import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Bell, Shield, Moon, Sun, Globe, Lock, Database } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { pageVariants } from '../../utils/motion';

const AdminSettings = () => {
  const { theme, toggleTheme, getThemeClasses } = useTheme();
  const { language, setLanguage, supportedLanguages } = useLanguage();
  const themeClasses = getThemeClasses();
  const [settings, setSettings] = useState({
    notifications: {
      emailAlerts: true,
      smsAlerts: false,
      emergencyAlerts: true,
      systemUpdates: true
    },
    security: {
      twoFactorAuth: false,
      sessionTimeout: '30',
      passwordExpiry: '90'
    },
    system: {
      timezone: 'UTC+5:30',
      autoBackup: true
    }
  });

  const handleToggle = (category, setting) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: !prev[category][setting]
      }
    }));
  };

  const handleInputChange = (category, setting, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [setting]: value
      }
    }));
  };

  return (
    <motion.div
      className={`min-h-screen ${themeClasses.background} p-6`}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="max-w-4xl mx-auto">
        <motion.div
          className={`${themeClasses.card} rounded-2xl shadow-xl p-8 border`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <h1 className={`text-3xl font-bold ${themeClasses.text} mb-8 flex items-center`}>
            <Settings className="w-8 h-8 mr-3 text-purple-600" />
            Admin Settings
          </h1>

          <div className="space-y-8">
            {/* Notifications */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4 flex items-center`}>
                <Bell className="w-5 h-5 mr-2 text-purple-600" />
                Notifications
              </h2>
              <div className="space-y-4">
                {Object.entries(settings.notifications).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className={`${themeClasses.text} capitalize`}>{key.replace(/([A-Z])/g, ' $1')}</span>
                    <button
                      onClick={() => handleToggle('notifications', key)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        value ? 'bg-purple-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          value ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Security */}
            <div className="border-b border-gray-200 pb-6">
              <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4 flex items-center`}>
                <Shield className="w-5 h-5 mr-2 text-purple-600" />
                Security
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={themeClasses.text}>Two-Factor Authentication</span>
                  <button
                    onClick={() => handleToggle('security', 'twoFactorAuth')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.security.twoFactorAuth ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.security.twoFactorAuth ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className={themeClasses.text}>Session Timeout (minutes)</span>
                  <select
                    value={settings.security.sessionTimeout}
                    onChange={(e) => handleInputChange('security', 'sessionTimeout', e.target.value)}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="15">15</option>
                    <option value="30">30</option>
                    <option value="60">60</option>
                    <option value="120">120</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <span className={themeClasses.text}>Password Expiry (days)</span>
                  <select
                    value={settings.security.passwordExpiry}
                    onChange={(e) => handleInputChange('security', 'passwordExpiry', e.target.value)}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="30">30</option>
                    <option value="60">60</option>
                    <option value="90">90</option>
                    <option value="180">180</option>
                  </select>
                </div>
              </div>
            </div>

            {/* System */}
            <div>
              <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4 flex items-center`}>
                <Database className="w-5 h-5 mr-2 text-purple-600" />
                System
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className={themeClasses.text}>Dark Mode</span>
                  <button
                    onClick={toggleTheme}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      theme === 'dark' ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className={themeClasses.text}>Language</span>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    {supportedLanguages.map(lang => (
                      <option key={lang.code} value={lang.code}>{lang.label}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <span className={themeClasses.text}>Timezone</span>
                  <select
                    value={settings.system.timezone}
                    onChange={(e) => handleInputChange('system', 'timezone', e.target.value)}
                    className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="UTC+5:30">UTC+5:30 (IST)</option>
                    <option value="UTC+0">UTC+0 (GMT)</option>
                    <option value="UTC-5">UTC-5 (EST)</option>
                    <option value="UTC+8">UTC+8 (SGT)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <span className={themeClasses.text}>Auto Backup</span>
                  <button
                    onClick={() => handleToggle('system', 'autoBackup')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      settings.system.autoBackup ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        settings.system.autoBackup ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <button className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors">
              Save Settings
            </button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AdminSettings;