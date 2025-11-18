import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:5000/api", 
  withCredentials: false,
});

// Add request interceptor to include token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Adding token to request:', token.substring(0, 20) + '...');
    } else {
      console.log('No token found in localStorage');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    // Log successful responses
    console.log(`✅ ${response.config.method.toUpperCase()} ${response.config.url} - ${response.status} OK`);
    if (response.data) {
      console.log('Response data:', response.data);
    }
    return response;
  },
  (error) => {
    // Log error responses
    if (error.response) {
      console.log(`❌ ${error.config.method.toUpperCase()} ${error.config.url} - ${error.response.status} ${error.response.statusText}`);
      console.log('Error data:', error.response.data);
    } else {
      console.log(`❌ Network Error: ${error.message}`);
    }
    
    if (error.response?.status === 401) {
      console.log('401 error - clearing auth data');
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Force page reload to reset auth state
      window.location.reload();
    }
    return Promise.reject(error);
  }
);