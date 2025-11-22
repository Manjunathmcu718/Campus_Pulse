import React, { useState, useEffect } from 'react';
import { alertAPI } from '../api/api';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadAlerts = async () => {
    try {
      const response = await alertAPI.getAll();
      setAlerts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading alerts:', error);
      setLoading(false);
    }
  };

  const handleStatusChange = async (alertId, newStatus) => {
    try {
      await alertAPI.update(alertId, { status: newStatus });
      loadAlerts();
    } catch (error) {
      console.error('Error updating alert:', error);
    }
  };

  const handleAddAction = async (alertId) => {
    const action = prompt('Enter the action taken:');
    if (action) {
      try {
        await alertAPI.update(alertId, { action_taken: action });
        loadAlerts();
      } catch (error) {
        console.error('Error updating alert:', error);
      }
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="spinner"></div>
      </div>
    );
  }

  const activeAlerts = alerts.filter(a => a.status === 'active');
  const monitoringAlerts = alerts.filter(a => a.status === 'monitoring');
  const resolvedAlerts = alerts.filter(a => a.status === 'resolved');

  const getSeverityBadgeClass = (severity) => {
    switch (severity) {
      case 'critical': return 'badge-negative';
      case 'warning': return 'badge-warning';
      default: return 'badge';
    }
  };

  const AlertCard = ({ alert }) => (
    <div className="card">
      <div className="card-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
          <h3 className="card-title">{alert.title}</h3>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            {new Date(alert.created_date).toLocaleString()}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <span className={getSeverityBadgeClass(alert.severity)}>
            {alert.severity}
          </span>
          <span className="badge">{alert.category}</span>
          <span className="badge">
            {alert.affected_count} {alert.affected_count === 1 ? 'student' : 'students'}
          </span>
        </div>
      </div>
      <div className="card-content">
        <p style={{ marginBottom: '16px' }}>{alert.description}</p>

        {alert.trending_keywords && alert.trending_keywords.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <p style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>Trending Keywords:</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {alert.trending_keywords.map((keyword, i) => (
                <span key={i} style={{
                  padding: '4px 12px',
                  background: 'rgba(168, 85, 247, 0.2)',
                  color: '#a855f7',
                  borderRadius: '12px',
                  fontSize: '12px'
                }}>
                  #{keyword}
                </span>
              ))}
            </div>
          </div>
        )}

        {alert.action_taken && (
          <div style={{
            padding: '12px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '8px',
            marginBottom: '16px'
          }}>
            <p style={{ fontSize: '12px', color: '#10b981', marginBottom: '4px' }}>Action Taken:</p>
            <p style={{ fontSize: '14px', color: '#cbd5e1' }}>{alert.action_taken}</p>
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px' }}>
          {alert.status === 'active' && (
            <>
              <button
                className="btn btn-outline"
                onClick={() => handleStatusChange(alert._id, 'monitoring')}
              >
                🔍 Monitor
              </button>
              <button
                className="btn btn-outline"
                onClick={() => handleAddAction(alert._id)}
              >
                ✏️ Add Action
              </button>
              <button
                className="btn btn-primary"
                onClick={() => handleStatusChange(alert._id, 'resolved')}
              >
                ✅ Resolve
              </button>
            </>
          )}
          {alert.status === 'monitoring' && (
            <>
              <button
                className="btn btn-outline"
                onClick={() => handleAddAction(alert._id)}
              >
                ✏️ Add Action
              </button>
              <button
                className="btn btn-primary"
                onClick={() => handleStatusChange(alert._id, 'resolved')}
              >
                ✅ Resolve
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <h1>⚠️ Alerts & Issues</h1>
        <p>Monitor and manage detected campus issues</p>
      </div>

      {activeAlerts.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '16px', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', animation: 'pulse 2s infinite' }} />
            Active Alerts ({activeAlerts.length})
          </h2>
          <div style={{ display: 'grid', gap: '16px' }}>
            {activeAlerts.map(alert => <AlertCard key={alert._id} alert={alert} />)}
          </div>
        </div>
      )}

      {monitoringAlerts.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', marginBottom: '16px', color: '#fff' }}>
            🔍 Monitoring ({monitoringAlerts.length})
          </h2>
          <div style={{ display: 'grid', gap: '16px' }}>
            {monitoringAlerts.map(alert => <AlertCard key={alert._id} alert={alert} />)}
          </div>
        </div>
      )}

      {resolvedAlerts.length > 0 && (
        <div>
          <h2 style={{ fontSize: '24px', marginBottom: '16px', color: '#fff' }}>
            ✅ Resolved ({resolvedAlerts.length})
          </h2>
          <div style={{ display: 'grid', gap: '16px' }}>
            {resolvedAlerts.map(alert => <AlertCard key={alert._id} alert={alert} />)}
          </div>
        </div>
      )}

      {alerts.length === 0 && (
        <div className="card">
          <div className="card-content" style={{ textAlign: 'center', padding: '48px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
            <h3 style={{ color: '#10b981', marginBottom: '8px', fontSize: '24px' }}>All Clear!</h3>
            <p style={{ color: '#94a3b8' }}>No alerts at the moment</p>
          </div>
        </div>
      )}
    </div>
  );
}