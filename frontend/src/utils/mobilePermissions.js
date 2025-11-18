import { Geolocation } from '@capacitor/geolocation';
import { Camera } from '@capacitor/camera';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

export const requestLocationPermission = async () => {
  if (!Capacitor.isNativePlatform()) return true;
  
  try {
    const permission = await Geolocation.requestPermissions();
    return permission.location === 'granted';
  } catch (error) {
    console.error('Location permission error:', error);
    return false;
  }
};

export const requestCameraPermission = async () => {
  if (!Capacitor.isNativePlatform()) return true;
  
  try {
    const permission = await Camera.requestPermissions();
    return permission.camera === 'granted';
  } catch (error) {
    console.error('Camera permission error:', error);
    return false;
  }
};

export const requestNotificationPermission = async () => {
  if (!Capacitor.isNativePlatform()) return true;
  
  try {
    const permission = await LocalNotifications.requestPermissions();
    return permission.display === 'granted';
  } catch (error) {
    console.error('Notification permission error:', error);
    return false;
  }
};

export const getCurrentLocation = async () => {
  try {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) throw new Error('Location permission denied');
    
    const coordinates = await Geolocation.getCurrentPosition();
    return {
      latitude: coordinates.coords.latitude,
      longitude: coordinates.coords.longitude
    };
  } catch (error) {
    console.error('Get location error:', error);
    throw error;
  }
};