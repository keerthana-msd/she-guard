import { Capacitor } from '@capacitor/core';

// Mobile app configuration
export const MOBILE_CONFIG = {
  // Your Flask backend URL - update this to your actual server
  API_BASE_URL: Capacitor.isNativePlatform() 
    ? 'https://your-server.com' // Production server for mobile
    : 'http://localhost:5000',   // Local development for web
  
  APP_NAME: 'She Guard',
  APP_VERSION: '1.0.0',
  
  // Feature flags for mobile
  FEATURES: {
    PUSH_NOTIFICATIONS: Capacitor.isNativePlatform(),
    BACKGROUND_LOCATION: Capacitor.isNativePlatform(),
    NATIVE_CAMERA: Capacitor.isNativePlatform(),
    OFFLINE_MODE: Capacitor.isNativePlatform()
  },
  
  // Mobile-specific settings
  MOBILE: {
    SPLASH_DURATION: 2000,
    STATUS_BAR_COLOR: '#8B5CF6',
    THEME_COLOR: '#8B5CF6'
  }
};

export const isMobile = () => Capacitor.isNativePlatform();
export const isAndroid = () => Capacitor.getPlatform() === 'android';
export const isIOS = () => Capacitor.getPlatform() === 'ios';