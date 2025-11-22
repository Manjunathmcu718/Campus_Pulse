from textblob import TextBlob
import nltk
from typing import Dict, List
import re

# Download required NLTK data
def download_nltk_data():
    packages = ['punkt', 'punkt_tab', 'stopwords']
    for package in packages:
        try:
            nltk.data.find(f'tokenizers/{package}')
        except LookupError:
            nltk.download(package, quiet=True)
    try:
        nltk.data.find('corpora/stopwords')
    except LookupError:
        nltk.download('stopwords', quiet=True)

download_nltk_data()

from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize

class SentimentAnalyzer:
    """
    Advanced Sentiment Analysis Engine for Campus Feedback
    Uses NLP techniques to analyze student feedback
    """
    
    def __init__(self):
        self.stop_words = set(stopwords.words('english'))
        
        # CRITICAL: Mental health crisis keywords - MUST CHECK FIRST
        self.crisis_keywords = [
            'suicide', 'suicidal', 'kill myself', 'end my life', 'want to die',
            'better off dead', 'no reason to live', 'cant go on', "can't go on",
            'self harm', 'self-harm', 'hurt myself', 'ending it all', 
            'commit suicide', 'end it all', 'take my life'
        ]
        
        # Severe mental health keywords
        self.severe_keywords = [
            'depressed', 'depression', 'severe anxiety', 'panic attack',
            'hopeless', 'worthless', 'hate myself', 'hate my life'
        ]
    
    def analyze_sentiment(self, text: str) -> str:
        """
        Analyze sentiment using TextBlob
        Returns: positive, neutral, or negative
        """
        text_lower = text.lower()
        
        # CHECK CRISIS KEYWORDS FIRST - HIGHEST PRIORITY
        if any(keyword in text_lower for keyword in self.crisis_keywords):
            return "negative"
        
        # Check severe mental health keywords
        if any(keyword in text_lower for keyword in self.severe_keywords):
            return "negative"
        
        # Check for strong negative words
        strong_negative = ['hate', 'terrible', 'worst', 'horrible', 'awful', 
                          'disgusting', 'pathetic', 'useless']
        if sum(1 for word in strong_negative if word in text_lower) >= 2:
            return "negative"
        
        # Use TextBlob for other cases
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity
        
        if polarity > 0.1:
            return "positive"
        elif polarity < -0.1:
            return "negative"
        else:
            return "neutral"
    
    def detect_emotion(self, text: str) -> str:
        """
        Detect specific emotion from text
        Returns: happy, excited, neutral, stressed, confused, frustrated, sad
        """
        text_lower = text.lower()
        
        # CHECK CRISIS KEYWORDS FIRST
        if any(keyword in text_lower for keyword in self.crisis_keywords):
            return "sad"
        
        # Emotion keywords dictionary
        emotions = {
            'sad': ['sad', 'depressed', 'depression', 'unhappy', 'disappointed', 
                   'down', 'miserable', 'hopeless', 'worthless', 'crying', 
                   'lonely', 'empty', 'numb'],
            'stressed': ['stressed', 'pressure', 'overwhelmed', 'anxious', 'worried', 
                        'burden', 'too much', 'exhausted', 'tired', 'panic', 'tense'],
            'frustrated': ['frustrated', 'annoyed', 'irritated', 'upset', 'angry', 
                          'mad', 'furious', 'hate', 'terrible', 'worst'],
            'confused': ['confused', 'unclear', 'lost', 'uncertain', 'puzzled', 
                        'dont understand', 'no idea'],
            'happy': ['happy', 'joy', 'great', 'excellent', 'amazing', 'wonderful', 
                     'fantastic', 'love', 'best', 'awesome', 'glad', 'pleased'],
            'excited': ['excited', 'thrilled', 'eager', 'enthusiastic', 'pumped', 
                       'looking forward', 'cant wait']
        }
        
        # Count emotion keywords
        emotion_scores = {}
        for emotion, keywords in emotions.items():
            score = sum(1 for keyword in keywords if keyword in text_lower)
            if score > 0:
                emotion_scores[emotion] = score
        
        if emotion_scores:
            return max(emotion_scores, key=emotion_scores.get)
        
        # Default based on sentiment
        sentiment = self.analyze_sentiment(text)
        if sentiment == "positive":
            return "happy"
        elif sentiment == "negative":
            return "frustrated"
        else:
            return "neutral"
    
    def determine_priority(self, text: str, sentiment: str) -> str:
        """
        Determine priority level based on keywords and sentiment
        Returns: low, medium, high, or critical
        """
        text_lower = text.lower()
        
        # CHECK CRISIS KEYWORDS FIRST - CRITICAL PRIORITY
        if any(keyword in text_lower for keyword in self.crisis_keywords):
            return "critical"
        
        # Priority keywords
        critical_keywords = ['urgent', 'emergency', 'critical', 'dangerous', 
                           'serious', 'immediate', 'safety', 'health risk']
        high_keywords = ['important', 'concerned', 'worried', 'problem', 
                        'issue', 'needs attention', 'please fix', 'depressed',
                        'anxiety', 'stressed', 'hopeless']
        
        if any(keyword in text_lower for keyword in critical_keywords):
            return "critical"
        elif any(keyword in text_lower for keyword in high_keywords):
            return "high"
        elif sentiment == "negative":
            return "high"
        elif sentiment == "positive":
            return "low"
        else:
            return "medium"
    
    def extract_keywords(self, text: str, num_keywords: int = 5) -> List[str]:
        """
        Extract important keywords from text using NLP
        Returns: List of top keywords
        """
        # Tokenize and clean
        words = word_tokenize(text.lower())
        words = [word for word in words if word.isalnum()]
        words = [word for word in words if word not in self.stop_words]
        words = [word for word in words if len(word) > 3]
        
        # Count frequency
        word_freq = {}
        for word in words:
            word_freq[word] = word_freq.get(word, 0) + 1
        
        # Get top keywords
        sorted_words = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)
        keywords = [word for word, freq in sorted_words[:num_keywords]]
        
        return keywords
    
    def full_analysis(self, text: str) -> Dict:
        """
        Perform complete sentiment analysis
        Returns: Dictionary with sentiment, emotion, priority, and keywords
        """
        sentiment = self.analyze_sentiment(text)
        emotion = self.detect_emotion(text)
        priority = self.determine_priority(text, sentiment)
        keywords = self.extract_keywords(text)
        
        return {
            "sentiment": sentiment,
            "emotion": emotion,
            "priority": priority,
            "keywords": keywords
        }


# Initialize global analyzer instance
analyzer = SentimentAnalyzer()