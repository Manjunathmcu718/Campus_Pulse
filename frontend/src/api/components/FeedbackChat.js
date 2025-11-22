import React, { useState, useEffect, useRef } from 'react';
import { messageAPI } from '../api/api';
import '../styles/FeedbackChat.css';

export default function FeedbackChat({ feedback, onClose }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const pollInterval = useRef(null);

  useEffect(() => {
    loadMessages();
    pollInterval.current = setInterval(loadMessages, 2000);

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [feedback._id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    try {
      const response = await messageAPI.getByFeedback(feedback._id);
      setMessages(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading messages:', error);
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await messageAPI.create({
        feedback_id: feedback._id,
        sender_name: senderName.trim() || 'Anonymous',
        content: newMessage.trim()
      });
      setNewMessage('');
      await loadMessages();
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive': return '#10b981';
      case 'negative': return '#ef4444';
      default: return '#f59e0b';
    }
  };

  return (
    <div className="chat-overlay" onClick={onClose}>
      <div className="chat-modal" onClick={(e) => e.stopPropagation()}>
        <div className="chat-header">
          <div>
            <h3 className="chat-title">💬 Discussion</h3>
            <p className="chat-subtitle">
              "{feedback.content.substring(0, 60)}..."
            </p>
          </div>
          <button className="chat-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="chat-info">
          <span className="badge">{feedback.category}</span>
          <span
            className="badge"
            style={{
              background: `${getSentimentColor(feedback.sentiment)}20`,
              color: getSentimentColor(feedback.sentiment),
              borderColor: `${getSentimentColor(feedback.sentiment)}40`
            }}
          >
            {feedback.sentiment}
          </span>
          <span className="badge">{feedback.department}</span>
          <span className="badge">{feedback.emotion}</span>
        </div>

        <div className="chat-messages">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
              <div className="spinner"></div>
            </div>
          ) : messages.length === 0 ? (
            <div className="chat-empty">
              <p style={{ fontSize: '48px', marginBottom: '16px' }}>💬</p>
              <p style={{ fontSize: '18px', fontWeight: '600', color: '#fff', marginBottom: '8px' }}>
                No messages yet
              </p>
              <p style={{ fontSize: '14px', color: '#94a3b8' }}>
                Be the first to start the conversation!
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg._id} className="message">
                <div className="message-header">
                  <span className="message-sender">{msg.sender_name}</span>
                  <span className="message-time">
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
                <p className="message-content">{msg.content}</p>
              </div>
            ))
          )}
          <div ref__={messagesEndRef} />
        </div>

        <form className="chat-input-form" onSubmit={handleSend}>
          <input
            type="text"
            className="chat-name-input"
            placeholder="Your name (optional)"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            maxLength={30}
          />
          <div className="chat-input-row">
            <input
              type="text"
              className="chat-message-input"
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              autoFocus
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={!newMessage.trim()}
            >
              📤 Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}