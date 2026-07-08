import axios from 'axios';

// Instantiates the base connection targeting your local Spring Boot port
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Request interceptor injects the stateless JWT context on the fly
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