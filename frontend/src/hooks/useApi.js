/**
 * hooks/useApi.js
 * Pre-configured axios instance pointing at the Flask backend.
 * JWT header is set globally in AuthContext; this just provides the baseURL.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5001',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the stored token on every request (in case of page refresh)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nb_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
