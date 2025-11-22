import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const feedbackAPI = {
  getAll: () => api.get('/feedback'),
  getById: (id) => api.get(`/feedback/${id}`),
  create: (data) => api.post('/feedback', data),
  update: (id, data) => api.put(`/feedback/${id}`, data),
  delete: (id) => api.delete(`/feedback/${id}`),
};

export const alertAPI = {
  getAll: () => api.get('/alerts'),
  getById: (id) => api.get(`/alerts/${id}`),
  update: (id, data) => api.put(`/alerts/${id}`, data),
  delete: (id) => api.delete(`/alerts/${id}`),
  getByCategory: (category) => api.get(`/alerts/category/${category}`),
  getByStatus: (status) => api.get(`/alerts/status/${status}`),
};

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getSentimentTrends: (days) => api.get(`/analytics/sentiment-trends?days=${days || 30}`),
  getTopics: (limit) => api.get(`/analytics/topics?limit=${limit || 30}`),
  getEmotionDistribution: () => api.get('/analytics/emotion-distribution'),
  getPriorityBreakdown: () => api.get('/analytics/priority-breakdown'),
  getCategorySentiment: () => api.get('/analytics/category-sentiment'),
  getRecentActivity: (limit) => api.get(`/analytics/recent-activity?limit=${limit || 20}`),
};

export const messageAPI = {
  getByFeedback: (feedbackId) => api.get(`/messages/${feedbackId}`),
  create: (data) => api.post('/messages', data),
  getCount: (feedbackId) => api.get(`/messages/${feedbackId}/count`),
  delete: (id) => api.delete(`/messages/${id}`),
};

export default api;