import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Phone, PhoneOff, User, Volume2, Settings, ArrowLeft, Upload, Music } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { createRingtoneUrl } from '../utils/ringtoneGenerator';

const FakeCall = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const [isCallActive, setIsCallActive] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [isRinging, setIsRinging] = useState(false);
  const [customRingtone, setCustomRingtone] = useState(null);
  const [generatedRingtones, setGeneratedRingtones] = useState({});
  const audioRef = useRef(null);
  const fileInputRef = useRef(null);
  const [callSettings, setCallSettings] = useState({
    callerName: 'Amma',
    callerNumber: '+91-9876543210',
    ringtone: 'default',
    delay: 0,
    autoAnswer: false
  });

  // Default ringtones
  const defaultRingtones = [
    { id: 'default', name: 'Default Ring', url: '/ringtones/default.mp3' },
    { id: 'classic', name: 'Classic Ring', url: '/ringtones/classic.mp3' },
    { id: 'melody', name: 'Melody', url: '/ringtones/melody.mp3' },
    { id: 'modern', name: 'Modern Ring', url: '/ringtones/modern.mp3' },
    { id: 'custom', name: 'Custom Ringtone', url: null }
  ];

  // Generate fallback ringtones on mount
  useEffect(() => {
    const generated = {};
    ['default', 'classic', 'melody', 'modern'].forEach(type => {
      const url = createRingtoneUrl(type);
      if (url) generated[type] = url;
    });
    setGeneratedRingtones(generated);

    return () => {
      // Cleanup generated URLs
      Object.values(generated).forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  useEffect(() => {
    let interval = null;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration(duration => duration + 1);
      }, 1000);
    } else {
      setCallDuration(0);
    }
    return () => clearInterval(interval);
  }, [isCallActive]);

  // Handle ringtone playing
  useEffect(() => {
    if (isRinging && audioRef.current) {
      audioRef.current.play().catch(err => console.error('Error playing ringtone:', err));
    } else if (!isRinging && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [isRinging]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const startFakeCall = () => {
    if (callSettings.delay > 0) {
      setTimeout(() => {
        setIsRinging(true);
        setTimeout(() => {
          setIsRinging(false);
          setIsCallActive(true);
        }, 5000); // Ring for 5 seconds before "answering"
      }, callSettings.delay * 1000);
    } else {
      setIsRinging(true);
      setTimeout(() => {
        setIsRinging(false);
        setIsCallActive(true);
      }, 5000); // Ring for 5 seconds before "answering"
    }
  };

  const endCall = () => {
    setIsCallActive(false);
    setIsRinging(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleCustomRingtone = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('audio/')) {
      const url = URL.createObjectURL(file);
      setCustomRingtone(url);
      setCallSettings({...callSettings, ringtone: 'custom'});
    } else {
      alert('Please select a valid audio file');
    }
  };

  const getRingtoneUrl = () => {
    if (callSettings.ringtone === 'custom' && customRingtone) {
      return customRingtone;
    }
    
    // Try to use uploaded MP3 first, fallback to generated ringtone
    const selected = defaultRingtones.find(r => r.id === callSettings.ringtone);
    const mp3Url = selected?.url;
    
    // Return generated ringtone as fallback
    return generatedRingtones[callSettings.ringtone] || mp3Url || generatedRingtones['default'];
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Indian preset callers
  const presetCallers = [
    { name: 'Amma', number: '+91-9876543210' },
    { name: 'Appa', number: '+91-9876501234' },
    { name: 'Boss Sir', number: '+91-9123456789' },
    { name: 'Doctor Sharma', number: '+91-9001234567' },
    { name: 'Best Friend', number: '+91-9988776655' }
  ];

  return (
    <div className={`min-h-screen ${themeClasses.background} p-6`}>
      {/* Audio element for ringtone */}
      <audio ref={audioRef} loop>
        <source src={getRingtoneUrl()} type="audio/mpeg" />
      </audio>
      
      {/* Hidden file input for custom ringtone */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleCustomRingtone}
        className="hidden"
      />
      {/* Back Arrow */}
      <motion.button
        onClick={() => navigate(-1)}
        className="mb-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
      >
        <ArrowLeft className="w-5 h-5" />
      </motion.button>
      
      <motion.div 
        className="max-w-lg mx-auto"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {!isCallActive ? (
          <>
            <div className="text-center mb-8">
              <motion.div 
                className="w-20 h-20 bg-gradient-to-br from-orange-500 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-xl"
                whileHover={{ scale: 1.05 }}
              >
                <Phone className="w-10 h-10 text-white" />
              </motion.div>
              <h1 className={`text-3xl font-bold ${themeClasses.text} mb-2`}>Fake Call</h1>
              <p className={themeClasses.textSecondary}>Escape smartly from boring or awkward situations</p>
            </div>

            <motion.div 
              className={`${themeClasses.card} rounded-3xl p-6 shadow-xl mb-6 border`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-xl font-bold ${themeClasses.text}`}>Call Preview</h2>
                <motion.button
                  className="text-orange-600 hover:text-orange-700"
                  onClick={() => setShowSettings(!showSettings)}
                  whileHover={{ scale: 1.05 }}
                >
                  <Settings className="w-5 h-5" />
                </motion.button>
              </div>

              <div className="bg-gray-900 rounded-2xl p-6 text-white mb-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-1">{callSettings.callerName}</h3>
                  <p className="text-gray-300 mb-4">{callSettings.callerNumber}</p>
                  <p className="text-sm text-gray-400">Incoming call...</p>
                </div>
              </div>

              <motion.button
                className="w-full bg-gradient-to-r from-orange-500 to-pink-600 text-white py-4 rounded-2xl font-bold text-lg"
                onClick={startFakeCall}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {callSettings.delay > 0 ? `Start Call in ${callSettings.delay}s` : 'Start Fake Call'}
              </motion.button>
            </motion.div>

            {showSettings && (
              <motion.div 
                className="bg-white rounded-3xl p-6 shadow-xl mb-6 border border-orange-100"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <h2 className="text-xl font-bold text-gray-800 mb-4">Call Settings</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Caller Name</label>
                    <input
                      type="text"
                      className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                      value={callSettings.callerName}
                      onChange={(e) => setCallSettings({...callSettings, callerName: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                    <input
                      type="text"
                      className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                      value={callSettings.callerNumber}
                      onChange={(e) => setCallSettings({...callSettings, callerNumber: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Delay (seconds)</label>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      className="w-full"
                      value={callSettings.delay}
                      onChange={(e) => setCallSettings({...callSettings, delay: parseInt(e.target.value)})}
                    />
                    <div className="text-center text-sm text-gray-600 mt-1">{callSettings.delay} seconds</div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Music className="w-4 h-4 inline mr-1" />
                      Ringtone
                    </label>
                    <div className="space-y-2">
                      {defaultRingtones.map((ringtone) => (
                        <label
                          key={ringtone.id}
                          className="flex items-center p-3 border border-gray-300 rounded-xl cursor-pointer hover:bg-orange-50 transition-colors"
                        >
                          <input
                            type="radio"
                            name="ringtone"
                            value={ringtone.id}
                            checked={callSettings.ringtone === ringtone.id}
                            onChange={(e) => setCallSettings({...callSettings, ringtone: e.target.value})}
                            className="mr-3"
                          />
                          <span className="flex-1">{ringtone.name}</span>
                          {ringtone.id === 'custom' && (
                            <motion.button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="ml-2 px-3 py-1 bg-orange-500 text-white rounded-lg text-sm flex items-center"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Upload className="w-3 h-3 mr-1" />
                              Upload
                            </motion.button>
                          )}
                        </label>
                      ))}
                      {customRingtone && callSettings.ringtone === 'custom' && (
                        <p className="text-xs text-green-600 mt-1">✓ Custom ringtone uploaded</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    {presetCallers.map((caller, index) => (
                      <motion.button
                        key={index}
                        className="p-3 bg-orange-50 rounded-xl text-left hover:bg-orange-100 transition-colors"
                        onClick={() => setCallSettings({...callSettings, callerName: caller.name, callerNumber: caller.number})}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <p className="font-semibold text-gray-800">{caller.name}</p>
                        <p className="text-sm text-gray-600">{caller.number}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </>
        ) : (
          <motion.div 
            className="bg-gray-900 text-white rounded-3xl p-8 shadow-2xl min-h-[600px] flex flex-col justify-between"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-center">
              <p className="text-sm text-gray-400 mb-2">{isRinging ? 'Incoming call...' : 'In call'}</p>
              <motion.div 
                className="w-32 h-32 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6"
                animate={isRinging ? {
                  scale: [1, 1.1, 1],
                  boxShadow: [
                    "0 0 0 0 rgba(251, 146, 60, 0.7)",
                    "0 0 0 20px rgba(251, 146, 60, 0)",
                    "0 0 0 0 rgba(251, 146, 60, 0)"
                  ]
                } : {}}
                transition={isRinging ? {
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut"
                } : {}}
              >
                <User className="w-16 h-16 text-white" />
              </motion.div>
              <h2 className="text-3xl font-bold mb-2">{callSettings.callerName}</h2>
              <p className="text-gray-300 mb-8">{callSettings.callerNumber}</p>
              
              {!isRinging && (
                <div className="text-2xl font-mono mb-8">
                  {formatTime(callDuration)}
                </div>
              )}
              {isRinging && (
                <motion.div 
                  className="text-lg text-orange-400 mb-8"
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  Ringing...
                </motion.div>
              )}
            </div>

            <div className="flex justify-center space-x-8">
              <motion.button
                className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center"
                onClick={endCall}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <PhoneOff className="w-8 h-8 text-white" />
              </motion.button>
              
              <motion.button
                className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Volume2 className="w-8 h-8 text-white" />
              </motion.button>
            </div>
          </motion.div>
        )}

        {!isCallActive && (
          <motion.div 
            className="bg-white rounded-3xl p-6 shadow-xl border border-orange-100"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4">How to Use</h2>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-orange-600 font-bold text-xs">1</span>
                </div>
                <p>Choose caller name and mobile number</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-orange-600 font-bold text-xs">2</span>
                </div>
                <p>Set a delay if you want the call later</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-orange-600 font-bold text-xs">3</span>
                </div>
                <p>Start the fake call to look busy instantly</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-orange-600 font-bold text-xs">4</span>
                </div>
                <p>Use it to safely avoid unwanted situations</p>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default FakeCall;