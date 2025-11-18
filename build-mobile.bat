@echo off
echo Building She-Guard Mobile App...

cd frontend

echo Step 1: Installing Capacitor...
call npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios

echo Step 2: Installing mobile plugins...
call npm install @capacitor/geolocation @capacitor/camera @capacitor/filesystem @capacitor/local-notifications @capacitor/status-bar @capacitor/splash-screen @capacitor/network @capacitor/device @capacitor/app @capacitor-community/http

echo Step 3: Initializing Capacitor...
call npx cap init "She Guard" "com.sheguard.app"

echo Step 4: Building React app...
call npm run build

echo Step 5: Adding mobile platforms...
call npx cap add android
call npx cap add ios

echo Step 6: Syncing files...
call npx cap sync

echo Mobile app setup complete!
echo To run on Android: npx cap run android
echo To run on iOS: npx cap run ios

pause