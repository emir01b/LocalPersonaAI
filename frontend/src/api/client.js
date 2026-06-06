import axios from 'axios';

const client = axios.create({
  baseURL: 'http://localhost:8001',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 120000,
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Bir hata oluştu';
    console.error('[API Error]', message);
    return Promise.reject(new Error(message));
  }
);

export default client;
