import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Phone, MapPin, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SOSButton = () => {
  const [isActivated, setIsActivated] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const navigate = useNavigate();

  const handleSOSPress = () => {
    if (isActivated) return;
    
    setIsActivated(true);
    setCountdown(5);
    
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          // Navigate to SOS page
          navigate('/sos');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCancel = () => {
    setIsActivated(false);
    setCountdown(null);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Main SOS Button */}
      <motion.div
        className="relative"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <motion.button
          onClick={handleSOSPress}
          disabled={isActivated}
          className={`w-32 h-32 rounded-full font-bold text-white text-xl shadow-2xl transition-all duration-300 ${
            isActivated
              ? 'bg-red-600 animate-pulse'
              : 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
          }`}
          animate={isActivated ? {
            boxShadow: [
              '0 0 0 0 rgba(239, 68, 68, 0.7)',
              '0 0 0 20px rgba(239, 68, 68, 0)',
              '0 0 0 0 rgba(239, 68, 68, 0)'
            ]
          } : {}}
          transition={{ duration: 1, repeat: isActivated ? Infinity : 0 }}
        >
          <div className="flex flex-col items-center">
            <AlertTriangle className="w-8 h-8 mb-1" />
            <span>SOS</span>
          </div>
        </motion.button>
        
        {countdown && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-red-600 rounded-full text-white text-3xl font-bold"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          >
            {countdown}
          </motion.div>
        )}
      </motion.div>

      {/* Status Text */}
      <div className="text-center">
        {isActivated ? (
          <div className="space-y-2">
            <p className="text-red-600 font-semibold">Emergency Alert Activating...</p>
            <p className="text-gray-600 text-sm">Notifying guardians and emergency services</p>
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-gray-800 font-semibold">Emergency SOS</p>
            <p className="text-gray-600 text-sm">Press and hold for 3 seconds to activate</p>
          </div>
        )}
      </div>

      {/* Cancel Button */}
      {isActivated && (
        <motion.button
          onClick={handleCancel}
          className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Cancel
        </motion.button>
      )}

      {/* Quick Actions */}
      <div className="flex space-x-4">
        <motion.button
          className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Phone className="w-4 h-4" />
          <span className="text-sm">Call 911</span>
        </motion.button>
        
        <motion.button
          className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <MapPin className="w-4 h-4" />
          <span className="text-sm">Share Location</span>
        </motion.button>
        
        <motion.button
          className="flex items-center space-x-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Users className="w-4 h-4" />
          <span className="text-sm">Alert Guardians</span>
        </motion.button>
      </div>
    </div>
  );
};

export default SOSButton;