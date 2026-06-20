import axios from 'axios';

let inMemoryToken = '';

export const getAccessToken = () => inMemoryToken;
export const setAccessToken = (token: string) => {
  inMemoryToken = token;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5196/api',
  withCredentials: true, // Necessary to send/receive HttpOnly refresh cookies!
});

// Request Interceptor: Attach JWT Access Token if available
api.interceptors.request.use(
  (config) => {
    if (inMemoryToken) {
      config.headers.Authorization = `Bearer ${inMemoryToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Capture X-New-Access-Token header for transparent token updates
api.interceptors.response.use(
  (response) => {
    const newAccessToken = response.headers['x-new-access-token'];
    if (newAccessToken) {
      setAccessToken(newAccessToken);
    }
    return response;
  },
  async (error) => {
    // If we get an unauthorized error (401), we can optionally redirect to login or clear token
    if (error.response?.status === 401) {
      setAccessToken('');
    }
    return Promise.reject(error);
  }
);

export default api;
