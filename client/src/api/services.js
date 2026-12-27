import { apiClient } from './client';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => apiClient.put('/users/profile', payload).then((r) => r.data),
};

export const entriesApi = {
  list: (params = {}) => apiClient.get('/entries', { params }).then((r) => r.data),
  getById: (id) => apiClient.get(`/entries/${id}`).then((r) => r.data),
  create: (payload) => apiClient.post('/entries', payload).then((r) => r.data),
  update: (id, payload) => apiClient.put(`/entries/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/entries/${id}`).then((r) => r.data),
  stats: () => apiClient.get('/entries/stats').then((r) => r.data),
};

export const aiApi = {
  history: () => apiClient.get('/ai/history').then((r) => r.data),
  chat: (message) => apiClient.post('/ai/chat', { message }).then((r) => r.data),
  generate: (type, preferences = '') =>
    apiClient.post('/ai/generate', { type, preferences }).then((r) => r.data),
  clearHistory: () => apiClient.delete('/ai/history').then((r) => r.data),
};
