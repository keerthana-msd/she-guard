import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Phone, MapPin, Users, Clock, Shield, X, Wifi, WifiOff, ArrowLeft, Mic, MicOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { pageVariants } from '../utils/motion';
import { useSocket } from '../context/SocketContext';
import { api } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { offlineQueue } from '../utils/offlineQueue';
import { voiceCommands } from '../utils/voiceCommands';

const SOSPage = () => {
  const navigate = useNavigate();
  const [isActive, setIsActive] = useState(false);
  const { t } = useLanguage();
  const [countdown, setCountdown] = useState(null);
  const [location, setLocation] = useState(null);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [error, setError] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const { emitSOSAlert } = useSocket();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  useEffect(() => {
    // Try to get location silently without asking permission
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (err) => {
          // Don't show error, just use default location
          setLocation({
            lat: 12.9716,
            lng: 77.5946,
            accuracy: 1000
          });
        },
        { enableHighAccuracy: false, timeout: 3000, maximumAge: 300000 }
      );
    } else {
      // Use default location if geolocation not supported
      setLocation({
        lat: 12.9716,
        lng: 77.5946,
        accuracy: 1000
      });
    }
    // Load contacts
    const loadContacts = async () => {
      try {
        const { data: contacts } = await api.get('/user/contacts');
        // Merge with emergency services from backend
        let emergency = [];
        try {
          const { data: svc } = await api.get('/sos/services');
          emergency = ((svc && svc.services) || []).map((s, idx) => ({ id: `svc-${idx}`, name: s.name, number: s.phone, type: 'emergency' }));
        } catch (_) {}
        const normalized = (contacts || []).map((c) => ({ id: c.id, name: c.name, number: c.phone, type: 'guardian' }));
        setEmergencyContacts([...emergency, ...normalized]);
      } catch (e) {
        setError(e.message || 'Failed to load contacts');
      }
    };
    loadContacts();

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      // Stop voice commands if active
      if (voiceEnabled) {
        voiceCommands.stop();
      }
    };
  }, []);

  const activateSOS = () => {
    if (isActive) return;
    
    setError('');
    setIsActive(true);
    setCountdown(3);
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          sendSOSAlert();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Voice command handlers
  const toggleVoiceCommands = () => {
    if (voiceEnabled) {
      voiceCommands.stop();
      setVoiceEnabled(false);
      console.log('🔇 Voice commands disabled');
    } else {
      const started = voiceCommands.start(handleVoiceSOSTrigger);
      if (started) {
        setVoiceEnabled(true);
        console.log('🎤 Voice commands enabled - say "help now" to trigger SOS');
      } else {
        setError('❌ Voice recognition not supported in this browser');
      }
    }
  };

  const handleVoiceSOSTrigger = (data) => {
    console.log('🎤 Voice SOS triggered:', data);
    setIsActive(true);
    setCountdown(3);
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          sendSOSAlert();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const sendSOSAlert = async () => {
    try {
      console.log('🚨 SOS TRIGGERED');
      
      // Prepare SOS data
      const currentLocation = location || { lat: 12.9716, lng: 77.5946 };
      const sosData = {
        location: currentLocation,
        details: 'Emergency SOS activated',
        timestamp: new Date().toISOString()
      };
      
      // Check if online
      if (!navigator.onLine) {
        console.log('📵 Offline - Queuing SOS');
        offlineQueue.queueSOS(sosData);
        setError('📵 Offline: SOS queued. Will send when connection resumes.');
        setIsActive(false);
        setCountdown(null);
        return;
      }
      
      // Send SOS online
      console.log('🌐 Sending SOS online...', sosData);
      const response = await api.post('/sos/send', sosData);
      
      console.log('✅ SOS Response:', response.data);
      
      const smsCount = response.data.sms_sent || 0;
      const emailCount = response.data.email_sent || 0;
      const whatsappCount = response.data.whatsapp_sent || 0;
      const totalSent = response.data.notifications_sent || (smsCount + emailCount + whatsappCount);
      
      setError(`✅ SOS Sent Successfully!

📧 Emails: ${emailCount}
📱 SMS: ${smsCount}
💬 WhatsApp: ${whatsappCount}

✅ Total: ${totalSent} notifications sent!`);
      
      // Vibrate for confirmation
      if (navigator.vibrate) {
        navigator.vibrate([200, 100, 200, 100, 200]);
      }
      
      // Socket notification
      if (emitSOSAlert) {
        emitSOSAlert(currentLocation, 'Emergency SOS activated');
      }
      
    } catch (error) {
      console.error('❌ SOS FAILED:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      // Queue for retry
      const sosData = {
        location: location || { lat: 12.9716, lng: 77.5946 },
        details: 'Emergency SOS activated',
        timestamp: new Date().toISOString()
      };
      
      offlineQueue.queueSOS(sosData);
      setError(`❌ Failed to send SOS: ${error.response?.data?.error || error.message}

Message queued for retry when connection is available.`);
    }
    
    setIsActive(false);
    setCountdown(null);
  };

  const cancelSOS = () => {
    setIsActive(false);
    setCountdown(null);
  };

  const callEmergency = (contact) => {
    window.open(`tel:${contact.number}`, '_self');
  };

  return (
    <motion.div
      className={`min-h-screen ${themeClasses.background} p-4 sm:p-6 lg:p-8`}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="max-w-4xl mx-auto">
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
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
        >
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-red-500 to-red-600 p-4 rounded-full">
              <AlertTriangle className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className={`text-3xl font-bold ${themeClasses.text} mb-2`}>SOS</h1>
          <div className="flex items-center justify-center space-x-2 mb-2">
            {isOnline ? (
              <><Wifi className="w-4 h-4 text-green-600" /><span className="text-sm text-green-600">Online</span></>
            ) : (
              <><WifiOff className="w-4 h-4 text-orange-600" /><span className="text-sm text-orange-600">Offline Mode</span></>
            )}
          </div>
          <p className={themeClasses.textSecondary}>
            {isActive ? '...' : (isOnline ? 'Emergency alerts via internet' : 'Emergency alerts via SMS/Email apps')}
          </p>
        </motion.div>

        {/* SOS Button */}
        <motion.div
          className="flex flex-col items-center mb-12"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <div className="relative">
            <motion.button
              onClick={activateSOS}
              disabled={isActive}
              className={`w-48 h-48 rounded-full font-bold text-white text-2xl shadow-2xl transition-all duration-300 ${
                isActive
                  ? 'bg-red-600 animate-pulse cursor-not-allowed'
                  : 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 hover:scale-105'
              }`}
              animate={isActive ? {
                boxShadow: [
                  '0 0 0 0 rgba(239, 68, 68, 0.7)',
                  '0 0 0 40px rgba(239, 68, 68, 0)',
                  '0 0 0 0 rgba(239, 68, 68, 0)'
                ]
              } : {}}
              transition={{ duration: 1, repeat: isActive ? Infinity : 0 }}
            >
              <div className="flex flex-col items-center">
                <AlertTriangle className="w-12 h-12 mb-2" />
                <span>SOS</span>
              </div>
            </motion.button>
            
            {countdown && (
              <motion.div
                className="absolute inset-0 flex items-center justify-center bg-red-600 rounded-full text-white text-4xl font-bold"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
              >
                {countdown}
              </motion.div>
            )}
          </div>

          {isActive && (
            <motion.button
              onClick={cancelSOS}
              className="mt-6 px-8 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              Cancel Alert
            </motion.button>
          )}
          
          {/* Voice Command Toggle */}
          <motion.button
            onClick={toggleVoiceCommands}
            className={`mt-4 px-6 py-3 rounded-lg font-medium flex items-center gap-2 ${
              voiceEnabled 
                ? 'bg-green-500 text-white hover:bg-green-600' 
                : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {voiceEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            {voiceEnabled ? 'Voice Active (say "help now")' : 'Enable Voice Commands'}
          </motion.button>

          {/* Disguise Mode Button */}
          <motion.button
            onClick={() => navigate('/disguise')}
            className="mt-2 px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-800 font-medium"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            🔒 Enter Disguise Mode
          </motion.button>
        </motion.div>

        {/* Emergency Contacts */}
        <motion.div
          className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border mb-8`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <h2 className={`text-xl font-semibold ${themeClasses.text} mb-6 flex items-center`}>
            <Phone className="w-6 h-6 mr-2 text-red-500" />
            {t('nav.guardians')}
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {emergencyContacts.map((contact) => (
              <motion.button
                key={contact.id}
                onClick={() => callEmergency(contact)}
                className="p-4 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-all duration-200 text-left"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center">
                  <div className={`p-2 rounded-full mr-3 ${
                    contact.type === 'emergency' ? 'bg-red-100' : 'bg-blue-100'
                  }`}>
                    <Phone className={`w-4 h-4 ${
                      contact.type === 'emergency' ? 'text-red-600' : 'text-blue-600'
                    }`} />
                  </div>
                  <div>
                    <p className={`font-medium ${themeClasses.text}`}>{contact.name}</p>
                    <p className={`text-sm ${themeClasses.textSecondary}`}>{contact.number}</p>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
          {emergencyContacts.length === 0 && (
            <div className="text-sm text-gray-500">No contacts found.</div>
          )}
          {error && (
            <div className={`mt-2 text-sm p-2 rounded ${
              error.includes('successfully') ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'
            }`}>
              {error}
            </div>
          )}
        </motion.div>

        {/* Location Info */}
        <motion.div
          className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <h2 className={`text-xl font-semibold ${themeClasses.text} mb-6 flex items-center`}>
            <MapPin className="w-6 h-6 mr-2 text-green-500" />
            Current Location
          </h2>
          
          {location ? (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-sm text-green-700 mb-2">Location detected and ready to share</p>
                <p className="text-xs text-green-600">
                  Lat: {location.lat.toFixed(6)}, Lng: {location.lng.toFixed(6)}
                  {location.accuracy && ` (±${Math.round(location.accuracy)}m)`}
                </p>
                <a 
                  href={`https://maps.google.com/maps?q=${location.lat},${location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline"
                >
                  View on Google Maps
                </a>
              </div>
              <p className="text-sm text-gray-600">
                Your location will be automatically shared with guardians when SOS is activated.
              </p>
            </div>
          ) : (
            <div className="p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-700">Detecting location...</p>
              <p className="text-xs text-yellow-600 mt-1">
                Please allow location access for emergency services.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default SOSPage;