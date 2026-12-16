import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;
    const serverError = error.response?.data?.error;

    const normalized = {
      status,
      code:
        serverError?.code ||
        (error.code === 'ECONNABORTED' ? 'TIMEOUT' : 'NETWORK_ERROR'),
      message:
        serverError?.message ||
        (error.code === 'ECONNABORTED'
          ? 'Request timed out. The server may be waking up—please retry.'
          : 'Unable to reach the server. Please check your connection.'),
      fields: serverError?.fields || {},
    };

    return Promise.reject(normalized);
  }
);

export default apiClient;
