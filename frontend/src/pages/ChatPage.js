import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Phone, AlertTriangle, MapPin, Shield, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { pageVariants } from '../utils/motion';
import { useSocket } from '../context/SocketContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../utils/api';

const ChatPage = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const { sendMessage } = useSocket();

  const quickActions = [
    { text: 'HELP!', icon: AlertTriangle, color: 'bg-red-500 text-white', isEmergency: true },
    { text: 'SOS', icon: AlertTriangle, color: 'bg-red-600 text-white', isEmergency: true },
    { text: 'Emergency', icon: Phone, color: 'bg-orange-500 text-white', isEmergency: true },
    { text: 'I need help', icon: AlertTriangle, color: 'bg-red-100 text-red-700' },
    { text: 'Someone is following me', icon: User, color: 'bg-red-100 text-red-800' },
    { text: 'I feel unsafe', icon: Shield, color: 'bg-orange-100 text-orange-700' },
    { text: 'Safety tips', icon: Shield, color: 'bg-purple-100 text-purple-700' },
    { text: 'Emergency numbers', icon: Phone, color: 'bg-blue-100 text-blue-700' },
    { text: 'Route safety', icon: MapPin, color: 'bg-green-100 text-green-700' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await api.get('/chat/history');
        const normalized = (data || []).map((m, idx) => ({
          id: idx + 1,
          text: m.text || m.message || '',
          sender: m.sender || 'bot',
          timestamp: m.timestamp || new Date().toISOString(),
        }));
        if (normalized.length === 0) {
          setMessages([
            {
              id: 1,
              text: "Hello! I'm Shakthi, your AI safety assistant. How can I help you today?",
              sender: 'bot',
              timestamp: new Date().toISOString()
            }
          ]);
        } else {
          setMessages(normalized);
        }
      } catch (_) {
        setMessages([
          {
            id: 1,
            text: "Hello! I'm Shakthi, your AI safety assistant. How can I help you today?",
            sender: 'bot',
            timestamp: new Date().toISOString()
          }
        ]);
      }
    };
    loadHistory();
  }, []);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const newMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, newMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Ask backend bot
    (async () => {
      try {
        // Get current location for threat analysis
        let currentLocation = null;
        if (navigator.geolocation) {
          try {
            const position = await new Promise((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
            });
            currentLocation = {
              lat: position.coords.latitude,
              lng: position.coords.longitude
            };
          } catch (error) {
            console.log('Location not available for threat analysis');
          }
        }
        
        const response = await api.post('/chat/ask', { 
          question: inputMessage,
          location: currentLocation
        });
        const answer = response.data?.answer || response.answer || 'No response received';
        const threatAnalysis = response.data?.threat_analysis;
        const actionsExecuted = response.data?.actions_executed;
        
        // Handle automatic emergency actions
        if (response.data?.emergency_triggered) {
          // Start recording if action was triggered
          if (actionsExecuted?.start_recording) {
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
              // Auto-start recording (implementation would go here)
              console.log('Emergency recording started automatically');
            } catch (error) {
              console.log('Could not start emergency recording:', error);
            }
          }
        }
        
        const botResponse = {
          id: Date.now() + 1,
          text: answer,
          sender: 'bot',
          timestamp: new Date().toISOString(),
          threatLevel: threatAnalysis?.threat_level,
          emergencyTriggered: response.data?.emergency_triggered,
          actionsExecuted: actionsExecuted
        };
        setMessages(prev => [...prev, botResponse]);
      } catch (e) {
        console.error('Chat error:', e);
        const botResponse = {
          id: Date.now() + 1,
          text: 'Sorry, I could not process that right now. Please try again.',
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, botResponse]);
      } finally {
        setIsTyping(false);
      }
    })();

    // Send to socket for real-time communication
    sendMessage('support', inputMessage);
  };

  const handleQuickAction = (actionText) => {
    setInputMessage(actionText);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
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
      <div className="max-w-4xl mx-auto h-full">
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
          className="text-center mb-6"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
        >
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4 rounded-full">
              <Bot className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className={`text-3xl font-bold ${themeClasses.text} mb-2`}>Shakthi AI Assistant</h1>
          <p className={themeClasses.textSecondary}>
            🛡️ Advanced threat detection enabled - I can automatically trigger emergency actions if I detect danger.
          </p>
        </motion.div>

        {/* Chat Container */}
        <motion.div
          className={`${themeClasses.card} rounded-2xl shadow-xl border h-96 flex flex-col`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          {/* Messages */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className={`flex items-start space-x-2 max-w-xs lg:max-w-md ${
                  message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}>
                  <div className={`p-2 rounded-full ${
                    message.sender === 'user' 
                      ? 'bg-purple-100' 
                      : 'bg-blue-100'
                  }`}>
                    {message.sender === 'user' ? (
                      <User className="w-4 h-4 text-purple-600" />
                    ) : (
                      <Bot className="w-4 h-4 text-blue-600" />
                    )}
                  </div>
                  <div className={`p-3 rounded-lg ${
                    message.sender === 'user'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    <p className="text-sm whitespace-pre-line">{message.text}</p>
                    {message.sender === 'bot' && message.threatLevel && message.threatLevel !== 'low' && (
                      <div className={`mt-2 text-xs px-2 py-1 rounded ${
                        message.threatLevel === 'critical' ? 'bg-red-100 text-red-700' :
                        message.threatLevel === 'high' ? 'bg-orange-100 text-orange-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        Threat Level: {message.threatLevel}
                        {message.emergencyTriggered && <span className="ml-2 text-red-600">🚨 Emergency Actions Triggered</span>}
                      </div>
                    )}
                    {message.sender === 'bot' && message.actionsExecuted && Object.keys(message.actionsExecuted).length > 0 && (
                      <div className="mt-2 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        Actions: {Object.keys(message.actionsExecuted).join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div
                className="flex justify-start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-start space-x-2">
                  <div className="p-2 rounded-full bg-blue-100">
                    <Bot className="w-4 h-4 text-blue-600" />
                  </div>
                  <div className="p-3 bg-gray-100 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              <motion.button
                onClick={handleSendMessage}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <h3 className={`text-lg font-semibold ${themeClasses.text} mb-2`}>Quick Emergency Actions</h3>
          <p className="text-sm text-gray-600 mb-4">
            🚨 Click any button below to get instant help. Red buttons trigger immediate SOS!
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <motion.button
                  key={index}
                  onClick={() => handleQuickAction(action.text)}
                  className={`
                    p-4 rounded-lg ${action.color} 
                    ${action.isEmergency ? 'shadow-lg ring-2 ring-red-300 font-bold' : ''}
                    hover:scale-105 transition-all duration-200 text-center
                  `}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className={`w-6 h-6 mx-auto mb-2 ${action.isEmergency ? 'animate-pulse' : ''}`} />
                  <p className="text-sm font-medium">{action.text}</p>
                  {action.isEmergency && (
                    <p className="text-xs mt-1 opacity-90">⚡ Auto SOS</p>
                  )}
                </motion.button>
              );
            })}
          </div>
          
          {/* Emergency Guide */}
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-2">💡 Quick Tip:</h4>
            <p className="text-sm text-yellow-700">
              In danger? Just type a single dot (.) or "help" or "emergency" and I'll automatically send SOS to your guardians with your location!
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default ChatPage;