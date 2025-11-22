import React, { useState } from 'react';
import { feedbackAPI } from '../api/api';

const DEPARTMENTS = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'MBA', 'Other'];
const CATEGORIES = ['Academic', 'Campus Life', 'Facilities', 'Food', 'Mental Health', 'Events', 'Placements', 'Administration', 'Other'];

export default function SubmitFeedback() {
  const [formData, setFormData] = useState({
    student_name: '',
    department: '',
    category: '',
    content: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await feedbackAPI.create(formData);
      setSuccess(true);
      setFormData({
        student_name: '',
        department: '',
        category: '',
        content: ''
      });
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>💬 Submit Feedback</h1>
        <p>Share your thoughts and help improve campus life</p>
      </div>

      {success && (
        <div style={{
          padding: '16px',
          background: 'rgba(16, 185, 129, 0.2)',
          border: '1px solid rgba(16, 185, 129, 0.5)',
          borderRadius: '12px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <span style={{ fontSize: '24px' }}>✅</span>
          <p style={{ color: '#10b981', fontWeight: '600' }}>
            Feedback submitted successfully! Thank you for sharing your thoughts.
          </p>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Your Feedback Matters</h3>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '8px' }}>
            All feedback is analyzed in real-time using AI to improve campus experience
          </p>
        </div>
        <div className="card-content">
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div className="form-group">
                <label className="form-label">
                  Your Name (Optional)
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.student_name}
                  onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                  placeholder="Leave blank for anonymous feedback"
                />
                <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                  Your feedback can be anonymous
                </p>
              </div>

              <div className="form-group">
                <label className="form-label">
                  Department <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <select
                  className="form-select"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  required
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                Category <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              >
                <option value="">Select category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Your Feedback <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <textarea
                className="form-textarea"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Share your thoughts, concerns, or suggestions in detail..."
                required
                style={{ minHeight: '150px' }}
              />
              <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                Be specific and constructive. AI will analyze sentiment and priority automatically.
              </p>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '16px', fontSize: '16px' }}
            >
              {loading ? (
                <>
                  <div style={{
                    width: '20px',
                    height: '20px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    display: 'inline-block',
                    marginRight: '8px'
                  }} />
                  Analyzing & Submitting...
                </>
              ) : (
                <>
                  📤 Submit Feedback
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <div className="card" style={{ marginTop: '24px' }}>
        <div className="card-header">
          <h3 className="card-title">How It Works</h3>
        </div>
        <div className="card-content">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🤖</div>
              <h4 style={{ color: '#fff', marginBottom: '8px' }}>AI Analysis</h4>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                Your feedback is analyzed using advanced NLP to detect sentiment and emotions
              </p>
            </div>
            <div>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>⚡</div>
              <h4 style={{ color: '#fff', marginBottom: '8px' }}>Real-Time</h4>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                Immediate processing and dashboard updates for quick action
              </p>
            </div>
            <div>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔒</div>
              <h4 style={{ color: '#fff', marginBottom: '8px' }}>Anonymous Option</h4>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                Submit feedback anonymously without fear of identification
              </p>
            </div>
            <div>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>💬</div>
              <h4 style={{ color: '#fff', marginBottom: '8px' }}>Public Discussion</h4>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                Join group chats on feedback items to discuss and collaborate
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}