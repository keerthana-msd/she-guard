import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Play, Pause, Square, Volume2, Settings, ArrowLeft } from 'lucide-react';
import { pageVariants } from '../utils/motion';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import offlineSOS from '../utils/offlineSOS';

const VoicePage = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordings, setRecordings] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState('');
  const recognitionRef = useRef(null);
  const triggerSOS = async () => {
    try {
      await api.post('/sos/send');
      alert('SOS alert sent successfully!');
    } catch (error) {
      const userData = {
        location: null,
        contacts: offlineSOS.getOfflineContacts(),
        userInfo: offlineSOS.getOfflineUserInfo()
      };
      
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          userData.location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          offlineSOS.triggerOfflineSOS(userData);
        }, () => {
          offlineSOS.triggerOfflineSOS(userData);
        });
      } else {
        offlineSOS.triggerOfflineSOS(userData);
      }
      alert('SOS triggered in offline mode!');
    }
  };

  const callEmergency = () => {
    window.open('tel:100');
  };

  const shareLocation = async () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        try {
          await api.post('/user/share-location', { location });
          alert('Location shared with guardians!');
        } catch (error) {
          const mapUrl = `https://maps.google.com/maps?q=${location.lat},${location.lng}`;
          navigator.share ? 
            navigator.share({ title: 'My Location', url: mapUrl }) :
            navigator.clipboard.writeText(mapUrl);
          alert('Location copied to clipboard!');
        }
      });
    }
  };

  const startFakeCall = () => {
    navigate('/fake-call');
  };

  const sendSafetyConfirmation = async () => {
    try {
      await api.post('/user/safety-status', { status: 'safe' });
      alert('Safety confirmation sent!');
    } catch (error) {
      alert('Safety status updated locally!');
    }
  };

  const [voiceCommands] = useState([
    { command: 'Hey Shakthi, help me', action: 'Send SOS alert', handler: triggerSOS },
    { command: 'Call emergency', action: 'Dial emergency services', handler: callEmergency },
    { command: 'Share my location', action: 'Send location to guardians', handler: shareLocation },
    { command: 'Fake call now', action: 'Activate fake call', handler: startFakeCall },
    { command: 'I am safe', action: 'Send safety confirmation', handler: sendSafetyConfirmation }
  ]);
  const [currentRecording, setCurrentRecording] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
        setLastCommand(transcript);
        processVoiceCommand(transcript);
      };
      
      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const startListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const processVoiceCommand = (transcript) => {
    const command = voiceCommands.find(cmd => 
      transcript.includes(cmd.command.toLowerCase()) ||
      cmd.command.toLowerCase().includes(transcript)
    );
    
    if (command && command.handler) {
      command.handler();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const audioChunks = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
        const audioUrl = URL.createObjectURL(audioBlob);
        const newRecording = {
          id: Date.now(),
          name: `Recording ${recordings.length + 1}`,
          duration: '0:00',
          timestamp: new Date().toLocaleString(),
          type: 'user',
          url: audioUrl
        };
        setRecordings(prev => [newRecording, ...prev]);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const playRecording = (recording) => {
    if (recording.url) {
      if (audioRef.current) {
        audioRef.current.src = recording.url;
        audioRef.current.play();
        setIsPlaying(true);
        setCurrentRecording(recording.id);
      }
    }
  };

  const pauseRecording = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setCurrentRecording(null);
    }
  };

  return (
    <motion.div
      className={`min-h-screen ${themeClasses.background} p-4 sm:p-6 lg:p-8`}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="max-w-6xl mx-auto">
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
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 rounded-full">
              <Mic className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className={`text-3xl font-bold ${themeClasses.text} mb-2`}>Shakthi Voice Assistant</h1>
          <p className={themeClasses.textSecondary}>
            Talk to Shakthi using voice commands for hands-free safety features.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Voice Recording */}
          <motion.div
            className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            <h2 className={`text-xl font-semibold ${themeClasses.text} mb-6 flex items-center`}>
              <Mic className="w-6 h-6 mr-2 text-purple-600" />
              Voice Recording
            </h2>

            {/* Recording Button */}
            <div className="flex flex-col items-center mb-8">
              <div className="flex space-x-4">
                <motion.button
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`w-24 h-24 rounded-full font-bold text-white text-lg shadow-2xl transition-all duration-300 ${
                    isRecording
                      ? 'bg-red-600 animate-pulse'
                      : 'bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isRecording ? (
                    <Square className="w-6 h-6" />
                  ) : (
                    <Mic className="w-6 h-6" />
                  )}
                </motion.button>
                
                <motion.button
                  onClick={isListening ? stopListening : startListening}
                  className={`w-24 h-24 rounded-full font-bold text-white text-lg shadow-2xl transition-all duration-300 ${
                    isListening
                      ? 'bg-green-600 animate-pulse'
                      : 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isListening ? (
                    <MicOff className="w-6 h-6" />
                  ) : (
                    <Volume2 className="w-6 h-6" />
                  )}
                </motion.button>
              </div>
              
              <div className="mt-4 text-center">
                <p className={themeClasses.textSecondary}>
                  {isRecording ? 'Recording... Tap to stop' : 'Tap to start recording'}
                </p>
                <p className={themeClasses.textSecondary}>
                  {isListening ? 'Listening for commands...' : 'Tap to start voice commands'}
                </p>
                {lastCommand && (
                  <p className={`text-sm mt-2 ${themeClasses.text}`}>
                    Last command: "{lastCommand}"
                  </p>
                )}
              </div>
            </div>

            {/* Recordings List */}
            <div className="space-y-3">
              <h3 className={`font-medium ${themeClasses.text}`}>Recent Recordings</h3>
              {recordings.map((recording) => (
                <div
                  key={recording.id}
                  className={`flex items-center justify-between p-3 ${themeClasses.cardHover} rounded-lg`}
                >
                  <div className="flex-1">
                    <p className={`font-medium ${themeClasses.text}`}>{recording.name}</p>
                    <p className={`text-sm ${themeClasses.textSecondary}`}>
                      {recording.duration} • {recording.timestamp}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => 
                        currentRecording === recording.id && isPlaying
                          ? pauseRecording()
                          : playRecording(recording)
                      }
                      className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                    >
                      {currentRecording === recording.id && isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <audio ref={audioRef} onEnded={() => { setIsPlaying(false); setCurrentRecording(null); }} />
          </motion.div>

          {/* Voice Commands */}
          <motion.div
            className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            <h2 className={`text-xl font-semibold ${themeClasses.text} mb-6 flex items-center`}>
              <Volume2 className="w-6 h-6 mr-2 text-blue-600" />
              Voice Commands
            </h2>

            <div className="space-y-4">
              <p className={`${themeClasses.textSecondary} text-sm`}>
                Say any of these commands to activate safety features:
              </p>
              
              {voiceCommands.map((cmd, index) => (
                <motion.div
                  key={index}
                  className={`p-4 border ${themeClasses.border} rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 cursor-pointer`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
                  onClick={() => cmd.handler && cmd.handler()}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`font-medium ${themeClasses.text}`}>"{cmd.command}"</p>
                      <p className={`text-sm ${themeClasses.textSecondary}`}>{cmd.action}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          cmd.handler && cmd.handler();
                        }}
                        className="px-3 py-1 bg-purple-600 text-white text-xs rounded-full hover:bg-purple-700 transition-colors"
                      >
                        Test
                      </button>
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Voice Settings */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className={`font-medium ${themeClasses.text} mb-4 flex items-center`}>
                <Settings className="w-5 h-5 mr-2" />
                Voice Settings
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${themeClasses.text}`}>Voice Activation</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={isListening}
                      onChange={isListening ? stopListening : startListening}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${themeClasses.text}`}>Auto Recording</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default VoicePage;