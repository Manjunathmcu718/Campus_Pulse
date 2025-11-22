import React, { useState, useEffect } from 'react';
import { analyticsAPI, feedbackAPI } from '../api/api';
import ActivityFeed from '../components/ActivityFeed';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentFeedback, setRecentFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, feedbackRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        analyticsAPI.getRecentActivity(10)
      ]);
      setStats(statsRes.data);
      setRecentFeedback(feedbackRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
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

  if (!stats) {
    return (
      <div className="page">
        <div className="card">
          <div className="card-content">
            <p>Unable to load dashboard data</p>
          </div>
        </div>
      </div>
    );
  }

  const sentimentData = [
    { name: 'Positive', value: stats.positive, color: '#10b981' },
    { name: 'Neutral', value: stats.neutral, color: '#f59e0b' },
    { name: 'Negative', value: stats.negative, color: '#ef4444' }
  ];

  const categoryData = Object.entries(stats.category_breakdown).map(([name, value]) => ({
    name,
    value
  }));

  return (
    <div className="page">
      <div className="page-header">
        <h1>📊 Dashboard</h1>
        <p>Real-time student feedback analytics</p>
      </div>

      {/* Metric Cards */}
      <div className="grid">
        <div className="metric-card">
          <div className="metric-label">Total Feedback</div>
          <div className="metric-value">{stats.total_feedback}</div>
          <div className="metric-trend">All time</div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Positive Sentiment</div>
          <div className="metric-value">{stats.positive}</div>
          <div className="metric-trend" style={{ color: '#10b981' }}>
            {stats.sentiment_percentage.positive}%
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Negative Sentiment</div>
          <div className="metric-value">{stats.negative}</div>
          <div className="metric-trend" style={{ color: '#ef4444' }}>
            {stats.sentiment_percentage.negative}%
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-label">Active Alerts</div>
          <div className="metric-value">{stats.active_alerts}</div>
          <div className="metric-trend" style={{ color: stats.active_alerts > 0 ? '#f59e0b' : '#10b981' }}>
            {stats.active_alerts > 0 ? 'Needs attention' : 'All clear'}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        {/* Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Feedback by Category</h3>
          </div>
          <div className="card-content">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#94a3b8" angle={-45} textAnchor="end" height={100} />
                <YAxis stroke="#94a3b8" />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(30, 41, 59, 0.95)', 
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    color: '#fff'
                  }} 
                />
                <Bar dataKey="value" fill="#a855f7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment Distribution */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Sentiment Distribution</h3>
          </div>
          <div className="card-content">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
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
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Activity</h3>
        </div>
        <div className="card-content">
          <ActivityFeed feedbacks={recentFeedback} />
        </div>
      </div>
    </div>
  );
}