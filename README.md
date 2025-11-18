# 🛡️ She-Guard - Women's Safety Application

A comprehensive safety application designed to protect women through real-time SOS alerts, location tracking, and emergency communication features.

## 🚨 **FULLY FUNCTIONAL SOS SYSTEM**

✅ **SMS Alerts** - Send emergency SMS to all contacts  
✅ **Email Alerts** - Send detailed emergency emails with location  
✅ **Real-time Location** - GPS coordinates and address  
✅ **Multiple Contacts** - Alert all guardians simultaneously  
✅ **Mock Mode** - Works immediately without external setup  
✅ **Production Ready** - Easy configuration for real services  

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Setup SOS Services (Optional)
```bash
python setup_services.py
```
*Skip this for testing - the system works in mock mode!*

### 3. Start the Application
```bash
python run.py
```

### 4. Test SOS System
```bash
python test_sos.py
```

## 📱 Features

### 🚨 Emergency SOS
- **One-click SOS** with 5-second countdown
- **Automatic location detection** (GPS + address)
- **SMS alerts** to all emergency contacts
- **Email alerts** with detailed information and maps
- **Emergency services** quick dial (Police, Ambulance, etc.)

### 👥 Guardian Management
- **Add multiple contacts** with phone and email
- **Contact verification** and validation
- **Relationship tracking** (family, friends, etc.)

### 🗺️ Location Services
- **Real-time GPS tracking**
- **Address resolution** from coordinates
- **Google Maps integration**
- **Location sharing** via links

### 🔐 Security Features
- **JWT authentication**
- **Secure password hashing**
- **Rate limiting**
- **Input validation**

### 📊 Dashboard & Analytics
- **User dashboard** with safety statistics
- **Recent activity** tracking
- **SOS alert history**
- **Contact management**

## 🛠️ SOS System Setup

### Immediate Testing (No Setup Required)
The SOS system works immediately in **mock mode**:
- SMS messages printed to console
- Email content displayed in terminal
- Full SOS flow testing available
- Perfect for development and demonstration

### Production Setup

#### SMS Service (Twilio)
1. Sign up at [Twilio Console](https://console.twilio.com/)
2. Get Account SID, Auth Token, and Phone Number
3. Update `.env` file:
```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

#### Email Service (Gmail)
1. Enable 2-Factor Authentication on Gmail
2. Generate App Password: [Google App Passwords](https://myaccount.google.com/apppasswords)
3. Update `.env` file:
```env
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
```

## 📋 How to Test SOS

### 1. Add Emergency Contacts
1. Register/Login to the application
2. Go to **Profile** → **Add Contacts**
3. Add contacts with phone numbers and emails

### 2. Trigger SOS Alert
1. Navigate to **SOS Page**
2. Click the red **SOS** button
3. Wait for 5-second countdown (or cancel)
4. System automatically sends alerts to all contacts

### 3. Verify Results
Check the console output for delivery status:
```
🚨 SOS ALERT TRIGGERED by john_doe
Location: New York, NY (GPS: 40.7128, -74.0060)
Contacts to notify: 2

Notifying Mom (+919876543210)...
  ✅ SMS sent to Mom
  ✅ Email sent to Mom

📊 SOS Summary:
  SMS sent: 2/2
  Emails sent: 2/2
  Total successful: 4
```

## 🏗️ Project Structure

```
she-guard/
├── backend/                 # Flask backend
│   ├── routes/             # API endpoints
│   │   ├── sos_routes.py   # SOS alert system
│   │   ├── user_routes.py  # User management
│   │   └── ...
│   ├── services/           # Business logic
│   │   ├── sms_service.py  # SMS messaging
│   │   ├── email_service.py # Email alerts
│   │   └── message_service.py # Message generation
│   ├── models/             # Database models
│   └── utils/              # Utilities
├── frontend/               # React frontend
│   ├── src/
│   │   ├── pages/
│   │   │   ├── SOSPage.js  # SOS interface
│   │   │   └── ...
│   │   └── components/
├── .env                    # Configuration
├── requirements.txt        # Python dependencies
├── setup_services.py       # Service configuration
├── test_sos.py            # SOS system testing
└── SOS_SETUP.md           # Detailed setup guide
```

## 🔧 API Endpoints

### SOS System
- `POST /sos/send` - Trigger SOS alert
- `GET /sos/services` - Get emergency service numbers

### User Management
- `POST /user/contacts` - Add emergency contact
- `GET /user/contacts` - List contacts
- `PUT /user/contacts/<id>` - Update contact
- `DELETE /user/contacts/<id>` - Remove contact

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile

## 📱 Message Formats

### SMS Alert (Optimized for 160 chars)
```
🚨 EMERGENCY: John Doe needs help!
Time: 14:30
Location: GPS: 40.7128,-74.0060
Map: https://maps.google.com/maps?q=40.7128,-74.0060
RESPOND NOW!
```

### Email Alert (Detailed HTML)
- Professional HTML formatting
- Emergency header with red styling
- User details and timestamp
- Clickable Google Maps location link
- Contact information
- Automated system signature

## 🛡️ Security Features

- **JWT Token Authentication**
- **Password Hashing** (Werkzeug)
- **Input Validation** and sanitization
- **Rate Limiting** on API endpoints
- **CORS Protection**
- **SQL Injection Prevention**
- **XSS Protection**

## 🌐 Browser Support

- **Chrome** (Recommended)
- **Firefox**
- **Safari**
- **Edge**

*Location services require HTTPS in production*

## 📊 System Requirements

### Backend
- **Python 3.8+**
- **Flask 2.3+**
- **SQLite** (default) or PostgreSQL
- **2GB RAM** minimum

### Frontend
- **Node.js 16+**
- **React 18+**
- **Modern browser** with GPS support

## 🚀 Deployment

### Development
```bash
# Backend
python run.py

# Frontend (separate terminal)
cd frontend
npm start
```

### Production
```bash
# Install dependencies
pip install -r requirements.txt
cd frontend && npm install && npm run build

# Configure services
python setup_services.py

# Start production server
python run.py
```

## 🧪 Testing

### Run All Tests
```bash
python test_sos.py
```

### Manual Testing
1. **SOS Flow**: Register → Add Contacts → Trigger SOS
2. **Message Delivery**: Check console for delivery status
3. **Location Services**: Verify GPS detection works
4. **Contact Management**: Add/edit/delete contacts

## 📞 Emergency Services (Built-in)

- **Police**: 100
- **Fire Brigade**: 101
- **Ambulance**: 108
- **Women Helpline**: 1091
- **Child Helpline**: 1098
- **Tourist Helpline**: 1363

## 🔍 Troubleshooting

### SOS Not Working?
1. Check console for error messages
2. Verify contacts are added with valid phone/email
3. Ensure location permissions are granted
4. Run `python test_sos.py` for diagnostics

### SMS/Email Not Sending?
1. **Mock Mode**: Messages appear in console (normal for testing)
2. **Production**: Check credentials in `.env` file
3. **Twilio**: Verify account balance and phone number
4. **Gmail**: Use App Password, not regular password

### Location Not Detected?
1. Allow location access in browser
2. Use HTTPS for production deployment
3. Check browser console for GPS errors

## 📚 Documentation

- **[SOS Setup Guide](SOS_SETUP.md)** - Detailed configuration
- **[API Documentation](docs/api.md)** - Endpoint reference
- **[Deployment Guide](docs/deployment.md)** - Production setup

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Issues**: [GitHub Issues](https://github.com/your-repo/she-guard/issues)
- **Documentation**: [Wiki](https://github.com/your-repo/she-guard/wiki)
- **Email**: support@she-guard.com

---

## ⚡ **Ready to Use!**

The SOS system is **fully functional** and ready for immediate testing:

1. **`python run.py`** - Start the application
2. **Register/Login** - Create your account
3. **Add Contacts** - Go to Profile → Add emergency contacts
4. **Test SOS** - Click the SOS button and watch the magic happen!

**No external setup required for testing - the system works in mock mode out of the box!**

🛡️ **Stay Safe with She-Guard!**#   s h e - g u a r d  
 #   s h e - g u a r d  
 