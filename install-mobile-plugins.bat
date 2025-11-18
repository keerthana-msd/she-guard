@echo off
echo Installing Capacitor Mobile Plugins...

cd frontend

echo Installing core plugins...
npm install @capacitor/geolocation @capacitor/camera @capacitor/filesystem @capacitor/local-notifications @capacitor/status-bar @capacitor/splash-screen @capacitor/network @capacitor/device @capacitor/app

echo Installing community plugins...
npm install @capacitor-community/http

echo Setup complete!
pause