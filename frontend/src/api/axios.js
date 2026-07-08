import axios from 'axios';

const devBaseUrl = 'http://localhost:8080/api';
const prodBaseUrl = '/api';

const api = axios.create({
  baseURL: window.location.hostname === 'localhost' ? devBaseUrl : prodBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;