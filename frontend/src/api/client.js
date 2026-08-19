import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer Token if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('digiplus_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('digiplus_token');
      localStorage.removeItem('digiplus_user');
    }
    return Promise.reject(error);
  }
);

// API Endpoints Methods
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

export const ticketsAPI = {
  create: (data) => api.post('/tickets', data),
  list: (params) => api.get('/tickets', { params }),
  getDetails: (id) => api.get(`/tickets/${id}`),
  update: (id, data) => api.patch(`/tickets/${id}`, data),
  getComments: (id) => api.get(`/tickets/${id}/comments`),
  addComment: (id, data) => api.post(`/tickets/${id}/comments`, data),
};

export const agentAPI = {
  analyze: (ticketId) => api.post(`/tickets/${ticketId}/analyze`),
  getAnalysis: (ticketId) => api.get(`/tickets/${ticketId}/analysis`),
  getSimilar: (ticketId, topK = 5) => api.get(`/tickets/${ticketId}/similar`, { params: { top_k: topK } }),
};

export const approvalsAPI = {
  getQueue: () => api.get('/approvals'),
  submitDecision: (ticketId, data) => api.post(`/approvals/${ticketId}`, data),
  getHistory: (ticketId) => api.get(`/approvals/${ticketId}/history`),
};

export const knowledgeAPI = {
  list: (params) => api.get('/knowledge', { params }),
  getDetails: (id) => api.get(`/knowledge/${id}`),
  create: (data) => api.post('/knowledge', data),
  update: (id, data) => api.put(`/knowledge/${id}`, data),
  delete: (id) => api.delete(`/knowledge/${id}`),
  reindex: () => api.post('/knowledge/reindex'),
};

export const analyticsAPI = {
  getStats: () => api.get('/analytics/stats'),
};

export default api;
