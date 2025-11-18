# She-Guard Mobile App Setup Guide

## Prerequisites
- Node.js 16+ installed
- Android Studio (for Android)
- Xcode (for iOS - Mac only)
- Your existing React app should be built and working

## Step 1: Install Capacitor
```bash
cd frontend
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android @capacitor/ios
```

## Step 2: Initialize Capacitor
```bash
npx cap init "She Guard" "com.sheguard.app"
```

## Step 3: Build React App
```bash
npm run build
```

## Step 4: Add Mobile Platforms
```bash
npx cap add android
npx cap add ios
```

## Step 5: Configure for Mobile
- Update capacitor.config.ts
- Add mobile-specific plugins
- Configure network permissions

## Step 6: Sync and Run
```bash
npx cap sync
npx cap run android
npx cap run ios
```