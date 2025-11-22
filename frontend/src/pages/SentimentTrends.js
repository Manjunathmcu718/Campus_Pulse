import React, { useState, useEffect } from 'react';
import { analyticsAPI } from '../api/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function SentimentTrends() {
  const [trendsData, setTrendsData] = useState([]);
  const [emotionData, setEmotionData] = useState([]);
  const [categorySentiment, setCategorySentiment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadData();
  }, [days]);

  const loadData = async () => {
    try {
      const [trends, emotions, catSentiment] = await Promise.all([
        analyticsAPI.getSentimentTrends(days),
        analyticsAPI.getEmotionDistribution(),
        analyticsAPI.getCategorySentiment()
      ]);
      setTrendsData(trends.data);
      setEmotionData(emotions.data);
      setCategorySentiment(catSentiment.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading trends:', error);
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

  const EMOTION_COLORS = {
    happy: '#10b981',
    excited: '#3b82f6',
    neutral: '#6b7280',
    stressed: '#f59e0b',
    confused: '#8b5cf6',
    frustrated: '#ef4444',
    sad: '#ec4899'
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>📈 Sentiment Trends</h1>
        <p>Deep dive into emotional patterns and insights</p>
      </div>

      {/* Time Period Filter */}
      <div style={{ marginBottom: '24px', display: 'flex', gap: '12px' }}>
        <button 
          className={days === 7 ? 'btn btn-primary' : 'btn btn-outline'}
          onClick={() => setDays(7)}
        >
          Last 7 Days
        </button>
        <button 
          className={days === 30 ? 'btn btn-primary' : 'btn btn-outline'}
          onClick={() => setDays(30)}
        >
          Last 30 Days
        </button>
        <button 
          className={days === 90 ? 'btn btn-primary' : 'btn btn-outline'}
          onClick={() => setDays(90)}
        >
          Last 90 Days
        </button>
      </div>

      {/* Sentiment Over Time */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <h3 className="card-title">Sentiment Over Time</h3>
        </div>
        <div className="card-content">
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={trendsData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="date" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip 
                contentStyle={{ 
                  background: 'rgba(30, 41, 59, 0.95)', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff'
                }} 
              />
              <Legend />
              <Line type="monotone" dataKey="positive" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
              <Line type="monotone" dataKey="neutral" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b' }} />
              <Line type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Emotion Distribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Emotion Distribution</h3>
          </div>
          <div className="card-content">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={emotionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ emotion, count }) => `${emotion}: ${count}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {emotionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={EMOTION_COLORS[entry.emotion] || '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(30, 41, 59, 0.95)', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Emotion Breakdown</h3>
          </div>
          <div className="card-content">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {emotionData.map((item) => (
                <div key={item.emotion}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ textTransform: 'capitalize', color: '#cbd5e1' }}>
                      {item.emotion}
                    </span>
                    <span style={{ fontWeight: 'bold', color: EMOTION_COLORS[item.emotion] }}>
                      {item.count}
                    </span>
                  </div>
                  <div style={{ 
                    width: '100%', 
                    height: '8px', 
                    background: 'rgba(255,255,255,0.1)', 
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${(item.count / Math.max(...emotionData.map(e => e.count))) * 100}%`,
                      height: '100%',
                      background: EMOTION_COLORS[item.emotion],
                      transition: 'width 0.5s'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Category Sentiment Analysis */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Sentiment by Category</h3>
        </div>
        <div className="card-content">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {categorySentiment.map((item) => (
              <div key={item.category} style={{
                padding: '16px',
                background: 'rgba(15, 23, 42, 0.6)',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <h4 style={{ marginBottom: '12px', color: '#fff', fontSize: '16px', fontWeight: '600' }}>
                  {item.category}
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span style={{ color: '#10b981' }}>Positive</span>
                    <span style={{ fontWeight: 'bold', color: '#10b981' }}>{item.positive}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span style={{ color: '#f59e0b' }}>Neutral</span>
                    <span style={{ fontWeight: 'bold', color: '#f59e0b' }}>{item.neutral}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span style={{ color: '#ef4444' }}>Negative</span>
                    <span style={{ fontWeight: 'bold', color: '#ef4444' }}>{item.negative}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}