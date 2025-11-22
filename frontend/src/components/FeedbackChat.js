import React, { useState, useEffect, useRef } from 'react';
import { messageAPI } from '../api/api';
import '../styles/FeedbackChat.css';

export default function FeedbackChat({ feedback, onClose }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const pollIntervalRef = useRef(null);

  useEffect(() => {
    loadMessages();
    // Poll for new messages every 3 seconds
    pollIntervalRef.current = setInterval(loadMessages, 3000);
    
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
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
      const response = await messageAPI.getByFeedbackId(feedback._id);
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
        {/* Header */}
        <div className="chat-header">
          <div>
            <h3 className="chat-title">Discussion</h3>
            <p className="chat-subtitle">
              "{feedback.content.substring(0, 60)}..."
            </p>
          </div>
          <button onClick={onClose} className="close-button">
            ✕
          </button>
        </div>

        {/* Feedback Info */}
        <div className="chat-info">
          <span className="info-badge" style={{ background: 'rgba(168, 85, 247, 0.2)', color: '#a855f7' }}>
            {feedback.category}
          </span>
          <span className="info-badge" style={{
            background: feedback.sentiment === 'positive' ? 'rgba(16, 185, 129, 0.2)' :
                       feedback.sentiment === 'negative' ? 'rgba(239, 68, 68, 0.2)' :
                       'rgba(245, 158, 11, 0.2)',
            color: getSentimentColor(feedback.sentiment)
          }}>
            {feedback.sentiment}
          </span>
          <span className="info-badge" style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#3b82f6' }}>
            {feedback.department}
          </span>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <div className="spinner"></div>
            </div>
          ) : messages.length === 0 ? (
            <div className="empty-messages">
              <p style={{ fontSize: '32px', marginBottom: '8px' }}>💬</p>
              <p style={{ fontWeight: '600', marginBottom: '4px' }}>No messages yet</p>
              <p style={{ fontSize: '14px', color: '#94a3b8' }}>Be the first to start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg._id} className="message-item">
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

        {/* Input Form */}
        <form onSubmit={handleSend} className="chat-form">
          <input
            type="text"
            placeholder="Your name (optional)"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            maxLength={30}
            className="chat-input"
          />
          <div style={{ display: 'flex', gap: '12px' }}>
            <input
              type="text"
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="chat-input"
              style={{ flex: 1 }}
              autoFocus
              required
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="send-button"
            >
              Send 📨
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}