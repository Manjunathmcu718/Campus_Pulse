import React, { useState } from 'react';
import FeedbackChat from './FeedbackChat';

export default function ActivityFeed({ feedbacks, loading }) {
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  if (loading) {
    return (
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Activity</h3>
        </div>
        <div className="card-content">
          <div style={{ display: 'flex', justifyContent: 'center', padding: '32px' }}>
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive': return '#10b981';
      case 'negative': return '#ef4444';
      default: return '#f59e0b';
    }
  };

  const getSentimentEmoji = (sentiment) => {
    switch (sentiment) {
      case 'positive': return '😊';
      case 'negative': return '😟';
      default: return '😐';
    }
  };

  return (
    <>
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Activity</h3>
        </div>
        <div className="card-content" style={{ maxHeight: '600px', overflowY: 'auto' }}>
          {feedbacks.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
              <p>No recent feedback</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {feedbacks.map((feedback) => (
                <div
                  key={feedback._id}
                  onClick={() => setSelectedFeedback(feedback)}
                  style={{
                    padding: '16px',
                    background: 'rgba(30, 41, 59, 0.5)',
                    border: '1px solid rgba(148, 163, 184, 0.1)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  className="activity-item"
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '20px' }}>
                      {getSentimentEmoji(feedback.sentiment)}
                    </span>
                    <div
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: getSentimentColor(feedback.sentiment),
                      }}
                    />
                    <span className="badge" style={{ fontSize: '11px' }}>
                      {feedback.category}
                    </span>
                    <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: 'auto' }}>
                      {new Date(feedback.created_date).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <p style={{
                    fontSize: '14px',
                    color: '#e2e8f0',
                    marginBottom: '8px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}>
                    {feedback.content}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                      {feedback.department}
                    </span>
                    {feedback.priority === 'high' || feedback.priority === 'critical' ? (
                      <span className="badge" style={{
                        background: feedback.priority === 'critical' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: feedback.priority === 'critical' ? '#ef4444' : '#f59e0b',
                        fontSize: '11px',
                      }}>
                        {feedback.priority}
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedFeedback && (
        <FeedbackChat
          feedback={selectedFeedback}
          onClose={() => setSelectedFeedback(null)}
        />
      )}
    </>
  );
}