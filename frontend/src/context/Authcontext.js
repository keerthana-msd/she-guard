import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check for existing user session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    console.log('Loading saved user:', savedUser, 'token exists:', !!savedToken);
    if (savedUser && savedToken) {
      try {
        const userData = JSON.parse(savedUser);
        console.log('Parsed user data:', userData);
        setUser(userData);
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  }, []);

  const login = async ({ email, password, role = 'user' }) => {
    setLoading(true);
    try {
      const endpoint = role === 'admin' ? '/auth/admin/login' : '/auth/login';
      console.log('Attempting login to:', endpoint, { email, role });
      const response = await api.post(endpoint, { email, password });
      console.log('Login response:', response);
      const data = response.data;
      const { token, user: userData, admin: adminData } = data;
      let user = userData || adminData;
      if (role === 'admin' && adminData) {
        user = { ...adminData, role: 'admin' };
      } else if (userData) {
        user = { ...userData, role: 'user' };
      }
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      console.log('Setting user in context:', user);
      setUser(user);
      setIsAuthenticated(true);
      return user;
    } catch (error) {
      console.error('Login failed:', error);
      console.error('Error response:', error.response);
      const message = error.response?.data?.error || 'Login failed. Please try again.';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      console.log('Attempting registration with data:', userData);
      const response = await api.post('/auth/register', userData);
      console.log('Registration response:', response);
      const data = response.data;
      const { token, user: userResponse } = data;
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userResponse));
      setUser(userResponse);
      setIsAuthenticated(true);
      return userResponse;
    } catch (error) {
      console.error('Register failed:', error);
      console.error('Error response:', error.response);
      const message = error.response?.data?.error || 'Registration failed. Please try again.';
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;