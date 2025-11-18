import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

/**
 * Disguise Mode - Fake Calculator Screen
 * Secret SOS trigger:
 * - Type: 100 (instant SOS - ONLY TRIGGER)
 */

const DisguiseModePage = ({ onSOSTrigger }) => {
  const [display, setDisplay] = useState('0');
  const navigate = useNavigate();

  const buttons = [
    'C', '±', '%', '÷',
    '7', '8', '9', '×',
    '4', '5', '6', '-',
    '1', '2', '3', '+',
    '0', '.', '='
  ];


  /**
   * Handle calculator button press
   */
  const handleButtonPress = (value) => {
    if (value === '=') {
      try {
        setDisplay(eval(display.replace('×', '*').replace('÷', '/')) || '0');
      } catch {
        setDisplay('Error');
      }
    } else if (value === 'C') {
      setDisplay('0');
    } else if (value === '±') {
      // Toggle positive/negative
      if (display !== '0' && display !== 'Error') {
        setDisplay(display.startsWith('-') ? display.slice(1) : '-' + display);
      }
    } else if (value === '%') {
      // Percentage
      try {
        setDisplay(String(parseFloat(display) / 100));
      } catch {
        setDisplay('Error');
      }
    } else {
      const newDisplay = display === '0' || display === 'Error' ? value : display + value;
      setDisplay(newDisplay);
      
      // Check for "100" trigger - automatically send SOS
      if (newDisplay === '100') {
        console.log('💯 Emergency code 100 detected! Triggering SOS...');
        setTimeout(() => {
          triggerSOS('code-100');
        }, 100); // Small delay to show the number first
      }
    }
  };

  /**
   * Trigger SOS (silent mode)
   */
  const triggerSOS = async (method) => {
    console.log(`🚨 SOS triggered via disguise mode: ${method}`);
    
    // Vibrate for haptic feedback (mobile only)
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }

    // Flash screen briefly (subtle)
    document.body.style.background = '#ff0000';
    setTimeout(() => {
      document.body.style.background = '';
    }, 100);

    // Send actual SOS request to backend
    try {
      // Get current location
      let location = { lat: 0, lng: 0 };
      
      if (navigator.geolocation) {
        try {
          const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 5000,
              enableHighAccuracy: true
            });
          });
          
          location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
        } catch (geoError) {
          console.warn('Could not get location:', geoError);
        }
      }
      
      // Send SOS to backend
      const response = await api.post('/sos/send', {
        location,
        details: `Emergency SOS from disguise mode (${method})`,
        timestamp: new Date().toISOString()
      });
      
      console.log('✅ SOS sent successfully:', response.data);
      
      // Show success message briefly (very subtle)
      setDisplay('SOS Sent');
      setTimeout(() => {
        setDisplay('0');
      }, 2000);
      
    } catch (error) {
      console.error('❌ Failed to send SOS:', error);
      
      // Still show error subtly
      setDisplay('Error');
      setTimeout(() => {
        setDisplay('0');
      }, 2000);
    }

    // Call parent SOS handler if provided
    if (onSOSTrigger) {
      onSOSTrigger({
        trigger: 'disguise',
        method: method,
        timestamp: new Date().toISOString(),
        silent: true
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Calculator Container with Shadow */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          
          {/* Calculator Header */}
          <div className="bg-gradient-to-r from-gray-700 to-gray-800 p-4 flex items-center gap-3">
            <div className="bg-gray-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-white text-xl font-semibold">Calculator</h1>
          </div>

          {/* Calculator Display */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-black p-8"
          >
            <div className="text-right">
              <div className="text-6xl font-light text-white mb-3 overflow-hidden">
                {display}
              </div>
              <div className="text-xs text-gray-400 mt-2">
                Enter 100 for emergency mode
              </div>
            </div>
          </motion.div>

          {/* Calculator Buttons */}
          <div className="bg-gray-100 p-5 grid grid-cols-4 gap-3">
            {buttons.map((btn) => (
              <motion.button
                key={btn}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleButtonPress(btn)}
                className={`
                  h-16 rounded-xl font-semibold text-xl shadow-md
                  ${btn === '0' ? 'col-span-2' : ''}
                  ${btn === 'C' || btn === '÷' || btn === '%' || btn === '±' ? 'bg-orange-500 text-white' : 
                    ['×', '-', '+', '='].includes(btn) ? 'bg-orange-500 text-white' :
                    'bg-gray-200 text-gray-800'}
                  hover:opacity-90 transition-all
                  active:scale-95
                `}
              >
                {btn}
              </motion.button>
            ))}
          </div>

        </div>

        {/* Hidden Instructions (only visible in dev mode) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-4 p-4 bg-yellow-100 rounded-lg text-yellow-800 text-xs shadow-md">
            <strong>🔒 Secret SOS Trigger:</strong>
            <ul className="mt-2 space-y-1">
              <li>• <strong>Type: 100</strong> (instant SOS)</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default DisguiseModePage;
