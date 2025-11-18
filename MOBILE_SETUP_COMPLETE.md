# 📱 She-Guard Mobile App - Complete Setup Guide

## 🚀 Quick Setup (Run this first)

```bash
# Run the automated setup
build-mobile.bat
```

## 📋 Manual Setup Steps

### 1. Install Dependencies
```bash
cd frontend
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npm install @capacitor/geolocation @capacitor/camera @capacitor/filesystem @capacitor/local-notifications @capacitor/status-bar @capacitor/splash-screen @capacitor/network @capacitor/device @capacitor/app @capacitor-community/http
```

### 2. Initialize Capacitor
```bash
npx cap init "She Guard" "com.sheguard.app"
```

### 3. Build React App
```bash
npm run build
```

### 4. Add Platforms
```bash
npx cap add android
npx cap add ios
```

### 5. Configure Permissions

**Android** - Add to `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.CALL_PHONE" />
<uses-permission android:name="android.permission.SEND_SMS" />
```

**iOS** - Add to `ios/App/App/Info.plist`:
```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>She-Guard needs location access for emergency alerts</string>
<key>NSCameraUsageDescription</key>
<string>She-Guard needs camera access to record evidence</string>
```

### 6. Update Backend URL
Edit `frontend/src/config/mobile.js`:
```javascript
API_BASE_URL: 'https://your-production-server.com'
```

### 7. Sync and Run
```bash
npx cap sync
npx cap run android  # For Android
npx cap run ios      # For iOS
```

## 🔧 Available Scripts

```bash
npm run mobile:build    # Build and sync
npm run mobile:android  # Run on Android
npm run mobile:ios      # Run on iOS
npm run mobile:sync     # Sync changes
```

## ✅ Features Working on Mobile

- ✅ All existing React components
- ✅ Flask backend API calls
- ✅ GPS location services
- ✅ Camera for evidence recording
- ✅ Push notifications
- ✅ SMS/Email alerts
- ✅ Offline storage
- ✅ Native device features

## 🔄 Development Workflow

1. Make changes to React code
2. Run `npm run mobile:build`
3. Test on device with `npm run mobile:android`

Your existing React frontend will work exactly the same on mobile!