import { CapacitorHttp } from '@capacitor/core';
import { Capacitor } from '@capacitor/core';

// Your Flask backend URL
const API_BASE_URL = 'http://localhost:5000';

class MobileApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = localStorage.getItem('token');
  }

  async request(method, endpoint, data = null) {
    const url = `${this.baseURL}${endpoint}`;
    
    const options = {
      url,
      method: method.toUpperCase(),
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { 'Authorization': `Bearer ${this.token}` })
      }
    };

    if (data) {
      options.data = data;
    }

    try {
      if (Capacitor.isNativePlatform()) {
        // Use Capacitor HTTP for mobile
        const response = await CapacitorHttp.request(options);
        return response.data;
      } else {
        // Use regular fetch for web
        const response = await fetch(url, {
          method: method.toUpperCase(),
          headers: options.headers,
          body: data ? JSON.stringify(data) : null
        });
        return await response.json();
      }
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async get(endpoint) {
    return this.request('GET', endpoint);
  }

  async post(endpoint, data) {
    return this.request('POST', endpoint, data);
  }

  async put(endpoint, data) {
    return this.request('PUT', endpoint, data);
  }

  async delete(endpoint) {
    return this.request('DELETE', endpoint);
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
  }
}

export const mobileApi = new MobileApiService();