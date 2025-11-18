import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, AlertTriangle, Play, Pause, RotateCcw, Bell, Users, Settings, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { api } from '../utils/api';

import backgroundTimer from '../utils/backgroundTimer';

const CheckInSOS = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [checkInTime, setCheckInTime] = useState(20);
  const [sosTriggered, setSosTriggered] = useState(false);
  const [checkIns, setCheckIns] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [location, setLocation] = useState(null);
  const [autoSOSEnabled, setAutoSOSEnabled] = useState(true);
  const [lastCheckIn, setLastCheckIn] = useState(null);

  useEffect(() => {
    loadCheckInHistory();
    loadContacts();
    getCurrentLocation();
    
    // Restore background timer
    backgroundTimer.restoreFromStorage();
    const remaining = backgroundTimer.getRemainingTime('checkin');
    if (remaining > 0) {
      setTimer(remaining);
      setIsActive(true);
      backgroundTimer.registerCallback('checkin', triggerAutoSOS);
    }
  }, []);

  const loadCheckInHistory = async () => {
    try {
      const response = await api.get('/user/checkins');
      setCheckIns(response.data || []);
    } catch (error) {
      // Load from localStorage as fallback
      const stored = localStorage.getItem('she_guard_checkins');
      if (stored) {
        setCheckIns(JSON.parse(stored));
      }
    }
  };

  const loadContacts = async () => {
    try {
      const response = await api.get('/user/contacts');
      setContacts(response.data || []);
    } catch (error) {
      setContacts([]);
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => console.log('Location access denied')
      );
    }
  };

  const saveCheckIn = async (checkInData) => {
    try {
      await api.post('/user/checkins', checkInData);
    } catch (error) {
      // Save locally if API fails
      const stored = JSON.parse(localStorage.getItem('she_guard_checkins') || '[]');
      stored.unshift(checkInData);
      localStorage.setItem('she_guard_checkins', JSON.stringify(stored.slice(0, 10)));
    }
  };

  const triggerAutoSOS = async () => {
    if (!autoSOSEnabled) {
      console.log('⚠️ Auto-SOS is disabled - skipping');
      return;
    }
    
    console.log('🚨 AUTO-SOS TRIGGERED - Check-in missed!');
    
    // Use default location to avoid permission dialogs
    const currentLocation = location || { lat: 12.9716, lng: 77.5946 };
    const sosMessage = `AUTO-SOS ALERT: User missed check-in after ${checkInTime} minutes. Last expected check-in: ${new Date().toLocaleTimeString()}. Please contact immediately!`;
    
    try {
      // Send SOS via backend API
      const response = await api.post('/sos/send', {
        location: currentLocation,
        details: sosMessage,
        timestamp: new Date().toISOString(),
        type: 'auto_checkin_missed'
      });
      
      console.log('✅ Auto-SOS sent via API:', response.data);
      
      const smsCount = response.data.sms_sent || 0;
      const emailCount = response.data.email_sent || 0;
      const whatsappCount = response.data.whatsapp_sent || 0;
      const totalNotifications = response.data.notifications_sent || (smsCount + emailCount + whatsappCount);
      const totalContacts = response.data.contacts_total || contacts.length;
      
      alert(`🚨 AUTO-SOS TRIGGERED!

Check-in missed after ${checkInTime} minutes.

📧 Emails sent: ${emailCount}
📱 SMS sent: ${smsCount}
💬 WhatsApp sent: ${whatsappCount}
✅ Total notifications: ${totalNotifications} to ${totalContacts} guardians`);
      
      // Mark SOS as triggered
      setSosTriggered(true);
    } catch (error) {
      console.error('❌ SOS API failed:', error);
      alert(`❌ Failed to send Auto-SOS alert!

Error: ${error.response?.data?.error || error.message || 'Unknown error'}

Please check your internet connection and try manual SOS.`);
    }

    // Save missed check-in record
    const missedCheckIn = {
      id: Date.now(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'missed',
      duration: `${checkInTime} min`,
      timestamp: new Date().toISOString(),
      sosTriggered: true
    };
    
    setCheckIns(prev => [missedCheckIn, ...prev.slice(0, 9)]);
    await saveCheckIn(missedCheckIn);
  };

  useEffect(() => {
    let interval = null;
    if (isActive && timer > 0) {
      interval = setInterval(() => {
        const remaining = backgroundTimer.getRemainingTime('checkin');
        if (remaining > 0) {
          setTimer(remaining);
        } else if (remaining === 0 && timer > 0) {
          // Timer just finished - trigger Auto-SOS!
          console.log('⏰ Timer expired! Triggering Auto-SOS...');
          setTimer(0);
          setIsActive(false);
          setSosTriggered(true);
          // Actually trigger the SOS
          triggerAutoSOS();
        }
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, timer]);

  const startTimer = () => {
    const duration = checkInTime * 60;
    setTimer(duration);
    setIsActive(true);
    setSosTriggered(false);
    
    // Start background timer
    backgroundTimer.startTimer('checkin', duration, triggerAutoSOS);
  };

  const pauseTimer = () => {
    setIsActive(false);
    backgroundTimer.stopTimer('checkin');
  };

  const resetTimer = () => {
    setTimer(0);
    setIsActive(false);
    setSosTriggered(false);
    backgroundTimer.stopTimer('checkin');
  };

  const checkIn = async () => {
    setIsActive(false);
    setTimer(0);
    setSosTriggered(false);
    backgroundTimer.stopTimer('checkin');
    
    const checkInData = {
      id: Date.now(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'completed',
      duration: `${checkInTime} min`,
      timestamp: new Date().toISOString(),
      location: location
    };
    
    setCheckIns(prev => [checkInData, ...prev.slice(0, 9)]);
    setLastCheckIn(new Date().toISOString());
    
    // Save check-in
    await saveCheckIn(checkInData);
    
    // Notify contacts of successful check-in
    try {
      await api.post('/user/checkin-notification', {
        message: `User checked in safely at ${checkInData.time}`,
        location: location
      });
      console.log('✅ Check-in notifications sent to guardians');
    } catch (error) {
      console.log('Check-in notification failed, but check-in recorded');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    const percentage = (timer / (checkInTime * 60)) * 100;
    if (percentage > 50) return 'text-green-500';
    if (percentage > 25) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className={`min-h-screen ${themeClasses.background} pt-20 pb-8`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Arrow */}
        <motion.button
          onClick={() => navigate(-1)}
          className="mb-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl mb-4">
            <Clock className="w-8 h-8 text-white" />
          </div>
          <h1 className={`text-4xl font-bold font-poppins ${themeClasses.text} mb-2`}>
            Check-in & Auto-SOS
          </h1>
          <p className={`text-lg ${themeClasses.textSecondary} font-merriweather`}>
            Set timers and trigger automatic SOS if check-in is missed
          </p>
        </motion.div>

        {/* SOS Alert */}
        {sosTriggered && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 bg-red-500 text-white p-6 rounded-2xl shadow-lg"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-8 h-8 animate-pulse" />
                <div>
                  <h3 className="text-xl font-bold">AUTO-SOS TRIGGERED!</h3>
                  <p>Check-in timer expired. {contacts.length} emergency contacts notified.</p>
                  {location && (
                    <p className="text-sm mt-1">Location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSosTriggered(false)}
                className="text-white hover:text-red-200 text-xl font-bold"
              >
                ×
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Timer Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className={`${themeClasses.card} rounded-2xl p-6 shadow-lg border`}
          >
            <h2 className={`text-xl font-bold ${themeClasses.text} mb-6`}>Check-in Timer</h2>
            
            {/* Timer Display */}
            <div className="text-center mb-8">
              <div className={`text-6xl font-bold font-mono ${getTimerColor()} mb-4`}>
                {formatTime(timer)}
              </div>
              <div className={themeClasses.textSecondary}>
                {isActive ? 'Time remaining until SOS' : 'Timer inactive'}
              </div>
            </div>

            {/* Timer Controls */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <label className={`text-sm font-medium ${themeClasses.text}`}>Duration (minutes):</label>
                <input
                  type="number"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(Math.max(1, parseInt(e.target.value) || 1))}
                  className={`w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent ${themeClasses.input}`}
                  min="1"
                  max="120"
                  disabled={isActive}
                />
              </div>
              
              <div className="flex items-center space-x-2 mb-4">
                <label className={`text-sm font-medium ${themeClasses.text}`}>Auto-SOS:</label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={autoSOSEnabled}
                    onChange={(e) => setAutoSOSEnabled(e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
                <span className={`text-xs ${themeClasses.textSecondary}`}>
                  {autoSOSEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>
              
              {contacts.length === 0 && (
                <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-3 py-2 rounded-lg text-sm">
                  ⚠️ No emergency contacts found. Add contacts in Profile to enable notifications.
                </div>
              )}

              <div className="flex space-x-3">
                {!isActive ? (
                  <motion.button
                    onClick={startTimer}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Play className="w-5 h-5" />
                    <span>Start Timer</span>
                  </motion.button>
                ) : (
                  <motion.button
                    onClick={pauseTimer}
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Pause className="w-5 h-5" />
                    <span>Pause</span>
                  </motion.button>
                )}
                
                <motion.button
                  onClick={resetTimer}
                  className="px-4 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-xl transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <RotateCcw className="w-5 h-5" />
                </motion.button>
              </div>

              {isActive && (
                <motion.button
                  onClick={checkIn}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Bell className="w-5 h-5" />
                  <span>Check In Now</span>
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Check-in History */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className={`${themeClasses.card} rounded-2xl p-6 shadow-lg border`}
          >
            <h2 className={`text-xl font-bold ${themeClasses.text} mb-6`}>Recent Check-ins</h2>
            
            <div className="space-y-3">
              {checkIns.length === 0 ? (
                <div className={`text-center py-8 ${themeClasses.textSecondary}`}>
                  <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No check-ins yet</p>
                  <p className="text-sm">Start your first timer to begin tracking</p>
                </div>
              ) : (
                checkIns.map((checkIn) => (
                  <div key={checkIn.id} className={`flex items-center justify-between p-3 ${themeClasses.cardHover} rounded-xl`}>
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${
                        checkIn.status === 'completed' ? 'bg-green-500' : 'bg-red-500'
                      }`}></div>
                      <div>
                        <div className={`font-medium ${themeClasses.text}`}>{checkIn.time}</div>
                        <div className={`text-sm ${themeClasses.textSecondary}`}>
                          {checkIn.duration}
                          {checkIn.sosTriggered && ' • SOS Sent'}
                        </div>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                      checkIn.status === 'completed' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {checkIn.status}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <div className={`${themeClasses.card} rounded-xl p-6 shadow-lg border text-center`}>
            <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-3" />
            <h3 className={`font-bold ${themeClasses.text} mb-2`}>Auto SOS Trigger</h3>
            <p className={`text-sm ${themeClasses.textSecondary}`}>Automatically alerts contacts if check-in is missed</p>
          </div>
          
          <div className={`${themeClasses.card} rounded-xl p-6 shadow-lg border text-center`}>
            <Users className="w-8 h-8 text-blue-500 mx-auto mb-3" />
            <h3 className={`font-bold ${themeClasses.text} mb-2`}>Guardian Alerts</h3>
            <p className={`text-sm ${themeClasses.textSecondary}`}>
              {contacts.length > 0 
                ? `Sends notifications to ${contacts.length} emergency contacts`
                : 'Add contacts in Profile to enable alerts'
              }
            </p>
          </div>
          
          <div className={`${themeClasses.card} rounded-xl p-6 shadow-lg border text-center`}>
            <Settings className="w-8 h-8 text-purple-500 mx-auto mb-3" />
            <h3 className={`font-bold ${themeClasses.text} mb-2`}>Flexible Timing</h3>
            <p className={`text-sm ${themeClasses.textSecondary}`}>Set custom check-in intervals from 1-120 minutes</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CheckInSOS;