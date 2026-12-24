import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true, // Always send httpOnly JWT cookies
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const userMessage =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';
    return Promise.reject({
      ...error,
      userMessage,
      status: error.response?.status || null,
      validationErrors: error.response?.data?.errors || null,
    });
  }
);

export default api;
