import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Shield, Bell, MapPin, Eye, EyeOff, Smartphone, Lock, Globe, Moon, Sun, Volume2, VolumeX, Vibrate, User, Save, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const Settings = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('privacy');
  const { theme, toggleTheme, getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const { language, setLanguage, supportedLanguages, t } = useLanguage();

  const [settings, setSettings] = useState({
    // Privacy Settings
    locationSharing: true,
    profileVisibility: 'guardians',
    dataCollection: false,
    anonymousReporting: true,
    
    // Security Settings
    twoFactorAuth: false,
    biometricLogin: true,
    sessionTimeout: 30,
    autoLock: true,
    
    // Notification Settings
    pushNotifications: true,
    emailNotifications: true,
    smsAlerts: true,
    emergencyAlerts: true,
    guardianNotifications: true,
    
    // App Settings
    darkMode: false,
    language: 'en',
    voiceCommands: true,
    hapticFeedback: true,
    soundEffects: true,
    
    // Emergency Settings
    sosCountdown: 5,
    autoCallPolice: false,
    shareLocationDuration: 60,
    emergencyContacts: 3
  });

  useEffect(() => {
    // Initialize from contexts
    setSettings(prev => ({ ...prev, darkMode: theme === 'dark', language }));
  }, [theme, language]);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveSettings = () => {
    localStorage.setItem('userSettings', JSON.stringify(settings));
    if (settings.language !== language) {
      setLanguage(settings.language);
    }
    alert('Settings saved successfully!');
  };

  const handleResetSettings = () => {
    if (window.confirm('Are you sure you want to reset all settings to default?')) {
      setSettings({
        locationSharing: true,
        profileVisibility: 'guardians',
        dataCollection: false,
        anonymousReporting: true,
        twoFactorAuth: false,
        biometricLogin: true,
        sessionTimeout: 30,
        autoLock: true,
        pushNotifications: true,
        emailNotifications: true,
        smsAlerts: true,
        emergencyAlerts: true,
        guardianNotifications: true,
        darkMode: false,
        language: 'en',
        voiceCommands: true,
        hapticFeedback: true,
        soundEffects: true,
        sosCountdown: 5,
        autoCallPolice: false,
        shareLocationDuration: 60,
        emergencyContacts: 3
      });
    }
  };

  const handleExportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'she-guard-settings.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const tabs = [
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'app', label: 'App Settings', icon: SettingsIcon },
    { id: 'emergency', label: 'Emergency', icon: Smartphone },
    { id: 'account', label: 'Account', icon: User }
  ];

  const ToggleSwitch = ({ enabled, onChange, label, description }) => (
    <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-b-0">
      <div className="flex-1">
        <h3 className="font-medium text-gray-800">{label}</h3>
        {description && <p className="text-sm text-gray-600 mt-1">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          enabled ? 'bg-purple-600' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            enabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  const SelectOption = ({ value, onChange, options, label, description }) => (
    <div className="py-4 border-b border-gray-100 last:border-b-0">
      <label className="block font-medium text-gray-800 mb-2">{label}</label>
      {description && <p className="text-sm text-gray-600 mb-3">{description}</p>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  );

  const NumberInput = ({ value, onChange, label, description, min, max, unit }) => (
    <div className="py-4 border-b border-gray-100 last:border-b-0">
      <label className="block font-medium text-gray-800 mb-2">{label}</label>
      {description && <p className="text-sm text-gray-600 mb-3">{description}</p>}
      <div className="flex items-center space-x-2">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          min={min}
          max={max}
          className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
        {unit && <span className="text-gray-600">{unit}</span>}
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'privacy':
        return (
          <div className="space-y-2">
            <ToggleSwitch
              enabled={settings.locationSharing}
              onChange={(value) => handleSettingChange('locationSharing', value)}
              label="Location Sharing"
              description="Allow guardians to see your location during emergencies"
            />
            <SelectOption
              value={settings.profileVisibility}
              onChange={(value) => handleSettingChange('profileVisibility', value)}
              label="Profile Visibility"
              description="Who can see your profile information"
              options={[
                { value: 'public', label: 'Public' },
                { value: 'guardians', label: 'Guardians Only' },
                { value: 'private', label: 'Private' }
              ]}
            />
            <ToggleSwitch
              enabled={settings.dataCollection}
              onChange={(value) => handleSettingChange('dataCollection', value)}
              label="Data Collection"
              description="Allow anonymous usage data collection for app improvement"
            />
            <ToggleSwitch
              enabled={settings.anonymousReporting}
              onChange={(value) => handleSettingChange('anonymousReporting', value)}
              label="Anonymous Reporting"
              description="Submit incident reports without personal identification"
            />
          </div>
        );
      
      case 'security':
        return (
          <div className="space-y-2">
            <ToggleSwitch
              enabled={settings.twoFactorAuth}
              onChange={(value) => handleSettingChange('twoFactorAuth', value)}
              label="Two-Factor Authentication"
              description="Add an extra layer of security to your account"
            />
            <ToggleSwitch
              enabled={settings.biometricLogin}
              onChange={(value) => handleSettingChange('biometricLogin', value)}
              label="Biometric Login"
              description="Use fingerprint or face recognition to unlock the app"
            />
            <NumberInput
              value={settings.sessionTimeout}
              onChange={(value) => handleSettingChange('sessionTimeout', value)}
              label="Session Timeout"
              description="Automatically log out after inactivity"
              min={5}
              max={120}
              unit="minutes"
            />
            <ToggleSwitch
              enabled={settings.autoLock}
              onChange={(value) => handleSettingChange('autoLock', value)}
              label="Auto-Lock"
              description="Automatically lock the app when switching to other apps"
            />
          </div>
        );
      
      case 'notifications':
        return (
          <div className="space-y-2">
            <ToggleSwitch
              enabled={settings.pushNotifications}
              onChange={(value) => handleSettingChange('pushNotifications', value)}
              label="Push Notifications"
              description="Receive notifications on your device"
            />
            <ToggleSwitch
              enabled={settings.emailNotifications}
              onChange={(value) => handleSettingChange('emailNotifications', value)}
              label="Email Notifications"
              description="Receive updates and alerts via email"
            />
            <ToggleSwitch
              enabled={settings.smsAlerts}
              onChange={(value) => handleSettingChange('smsAlerts', value)}
              label="SMS Alerts"
              description="Receive critical alerts via text message"
            />
            <ToggleSwitch
              enabled={settings.emergencyAlerts}
              onChange={(value) => handleSettingChange('emergencyAlerts', value)}
              label="Emergency Alerts"
              description="Receive government emergency alerts"
            />
            <ToggleSwitch
              enabled={settings.guardianNotifications}
              onChange={(value) => handleSettingChange('guardianNotifications', value)}
              label="Guardian Notifications"
              description="Notify guardians of your safety status"
            />
          </div>
        );
      
      case 'app':
        return (
          <div className="space-y-2">
            <ToggleSwitch
              enabled={theme === 'dark'}
              onChange={(enabled) => {
                toggleTheme();
                handleSettingChange('darkMode', enabled);
              }}
              label="Dark Mode"
              description="Use dark theme for better visibility in low light"
            />
            <SelectOption
              value={language}
              onChange={setLanguage}
              label="Language"
              description="Choose your preferred language"
              options={supportedLanguages.map(l => ({ value: l.code, label: l.label }))}
            />
            <ToggleSwitch
              enabled={settings.voiceCommands}
              onChange={(value) => handleSettingChange('voiceCommands', value)}
              label="Voice Commands"
              description="Enable voice control for hands-free operation"
            />
            <ToggleSwitch
              enabled={settings.hapticFeedback}
              onChange={(value) => handleSettingChange('hapticFeedback', value)}
              label="Haptic Feedback"
              description="Feel vibrations for button presses and alerts"
            />
            <ToggleSwitch
              enabled={settings.soundEffects}
              onChange={(value) => handleSettingChange('soundEffects', value)}
              label="Sound Effects"
              description="Play sounds for notifications and interactions"
            />
          </div>
        );
      
      case 'emergency':
        return (
          <div className="space-y-2">
            <NumberInput
              value={settings.sosCountdown}
              onChange={(value) => handleSettingChange('sosCountdown', value)}
              label="SOS Countdown"
              description="Delay before SOS alert is sent"
              min={0}
              max={30}
              unit="seconds"
            />
            <ToggleSwitch
              enabled={settings.autoCallPolice}
              onChange={(value) => handleSettingChange('autoCallPolice', value)}
              label="Auto-Call Police"
              description="Automatically call emergency services during SOS"
            />
            <NumberInput
              value={settings.shareLocationDuration}
              onChange={(value) => handleSettingChange('shareLocationDuration', value)}
              label="Location Sharing Duration"
              description="How long to share location during emergencies"
              min={15}
              max={240}
              unit="minutes"
            />
            <NumberInput
              value={settings.emergencyContacts}
              onChange={(value) => handleSettingChange('emergencyContacts', value)}
              label="Emergency Contacts"
              description="Maximum number of emergency contacts"
              min={1}
              max={10}
              unit="contacts"
            />
          </div>
        );
      
      case 'account':
        return (
          <div className="space-y-6">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-medium text-yellow-800 mb-2">Data Management</h3>
              <p className="text-sm text-yellow-700 mb-4">Manage your account data and settings</p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleExportSettings}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                >
                  Export Settings
                </button>
                <button
                  onClick={handleResetSettings}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                >
                  Reset to Default
                </button>
              </div>
            </div>
            
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-medium text-red-800 mb-2">Danger Zone</h3>
              <p className="text-sm text-red-700 mb-4">Irreversible and destructive actions</p>
              <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm">
                Delete Account
              </button>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen ${themeClasses.background} py-8`}>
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
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${themeClasses.card} backdrop-blur-md rounded-2xl shadow-xl border overflow-hidden`}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-6">
            <h1 className="text-3xl font-bold text-white flex items-center">
              <SettingsIcon className="w-8 h-8 mr-3" />
              {t('settings.title')}
            </h1>
            <p className="text-purple-100 mt-2">{t('settings.subtitle')}</p>
          </div>

          <div className="flex flex-col lg:flex-row">
            {/* Sidebar */}
            <div className="lg:w-1/3 bg-gray-50 p-6">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-all duration-300 ${
                        activeTab === tab.id
                          ? 'bg-purple-600 text-white shadow-lg'
                          : 'text-gray-700 hover:bg-purple-50 hover:text-purple-600'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Content */}
            <div className="lg:w-2/3 p-8">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-6 capitalize">
                  {t(`settings.tabs.${activeTab}`)}
                </h2>
                {renderTabContent()}
              </motion.div>

              {/* Action Buttons */}
              {activeTab !== 'account' && (
                <div className="mt-8 pt-6 border-t border-gray-200 flex flex-wrap gap-4">
                  <button 
                    onClick={handleSaveSettings}
                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-medium flex items-center"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    {t('settings.save')}
                  </button>
                  <button 
                    onClick={handleResetSettings}
                    className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all duration-300 font-medium"
                  >
                    {t('settings.reset')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;