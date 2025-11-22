import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Dashboard from './pages/Dashboard';
import SentimentTrends from './pages/SentimentTrends';
import Alerts from './pages/Alerts';
import SubmitFeedback from './pages/SubmitFeedback';
import Topics from './pages/Topics';

function App() {
  return (
    <Router>
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-header">
            <div className="logo">
              <div className="logo-icon">📊</div>
              <div>
                <h2>Campus Pulse</h2>
                <p>Real-Time Analytics</p>
              </div>
            </div>
          </div>
          
          <nav className="nav">
            <Link to="/" className="nav-link">
              <span className="nav-icon">📈</span>
              Dashboard
            </Link>
            <Link to="/sentiment-trends" className="nav-link">
              <span className="nav-icon">📊</span>
              Sentiment Trends
            </Link>
            <Link to="/alerts" className="nav-link">
              <span className="nav-icon">⚠️</span>
              Alerts & Issues
            </Link>
            <Link to="/submit-feedback" className="nav-link">
              <span className="nav-icon">💬</span>
              Submit Feedback
            </Link>
            <Link to="/topics" className="nav-link">
              <span className="nav-icon">#️⃣</span>
              Trending Topics
            </Link>
          </nav>

          <div className="sidebar-footer">
            <div className="status">
              <div className="status-indicator"></div>
              <span>System Live</span>
            </div>
          </div>
        </aside>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/sentiment-trends" element={<SentimentTrends />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/submit-feedback" element={<SubmitFeedback />} />
            <Route path="/topics" element={<Topics />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;