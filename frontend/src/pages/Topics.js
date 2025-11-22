import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../api/api';

export default function Topics() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const response = await analyticsAPI.getTopics(50);
      setTopics(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading topics:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="spinner"></div>
      </div>
    );
  }

  const maxCount = topics[0]?.count || 1;

  const getSizeClass = (count) => {
    const ratio = count / maxCount;
    if (ratio > 0.8) return { fontSize: '32px', fontWeight: '700' };
    if (ratio > 0.6) return { fontSize: '26px', fontWeight: '600' };
    if (ratio > 0.4) return { fontSize: '20px', fontWeight: '500' };
    if (ratio > 0.2) return { fontSize: '16px', fontWeight: '500' };
    return { fontSize: '14px', fontWeight: '400' };
  };

  const getColor = (index) => {
    const colors = [
      '#a855f7', '#ec4899', '#3b82f6', '#10b981', '#f59e0b',
      '#8b5cf6', '#ef4444', '#14b8a6', '#f97316', '#6366f1'
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>#️⃣ Trending Topics</h1>
        <p>Most discussed keywords and themes across campus</p>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <h3 className="card-title">Keyword Cloud</h3>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '4px' }}>
            Size represents frequency - larger keywords appear more often in feedback
          </p>
        </div>
        <div className="card-content">
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '16px',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '40px 20px',
            minHeight: '400px'
          }}>
            {topics.map((topic, index) => (
              <div
                key={topic.keyword}
                style={{
                  ...getSizeClass(topic.count),
                  color: getColor(index),
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  opacity: 0.9
                }}
                onMouseEnter={(e) => {
                  e.target.style.opacity = '1';
                  e.target.style.transform = 'scale(1.1)';
                  e.target.style.background = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.opacity = '0.9';
                  e.target.style.transform = 'scale(1)';
                  e.target.style.background = 'transparent';
                }}
                title={`Mentioned ${topic.count} times`}
              >
                #{topic.keyword}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Top 20 Keywords</h3>
        </div>
        <div className="card-content">
          <div style={{ display: 'grid', gap: '12px' }}>
            {topics.slice(0, 20).map((topic, index) => (
              <div
                key={topic.keyword}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: getColor(index),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  {index + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', color: '#fff', marginBottom: '4px' }}>
                    #{topic.keyword}
                  </div>
                  <div style={{
                    width: '100%',
                    height: '6px',
                    background: 'rgba(255,255,255,0.1)',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${(topic.count / maxCount) * 100}%`,
                      height: '100%',
                      background: getColor(index),
                      transition: 'width 0.5s'
                    }} />
                  </div>
                </div>
                <div style={{
                  padding: '4px 12px',
                  background: 'rgba(168, 85, 247, 0.2)',
                  borderRadius: '12px',
                  color: '#a855f7',
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  {topic.count}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}