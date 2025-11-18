import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut, Settings, Bell, Users, Clock3, Shield as ShieldIcon, WifiOff, Camera, PhoneCall, Bot, Scale, Eye, Mic, AlertTriangle, UserCheck, Clock, MapPin, CheckCheck, XIcon } from 'lucide-react';
import { useAuth } from '../../context/Authcontext';
import { useLanguage } from '../../context/LanguageContext';
import SheGuardLogo from '../Logo/SheGuardLogo';
import { api } from '../../utils/api';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const { t } = useLanguage();

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications?limit=10');
      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unread_count || 0);
    } catch (error) {
      console.log('Notifications not yet configured');
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      const response = await api.post(`/notifications/${notificationId}/read`);
      setUnreadCount(response.data.unread_count);
      setNotifications(notifications.map(n =>
        n.id === notificationId ? { ...n, is_read: true } : n
      ));
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setUnreadCount(0);
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  // Load notifications on mount
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: t('nav.dashboard'), path: '/dashboard' },
    { name: t('nav.guardians'), path: '/guardian' },
    { name: t('nav.sos'), path: '/sos' },
    { name: t('nav.voice'), path: '/voice' },
    { name: t('nav.chat'), path: '/chat' },
    { name: t('nav.fakeCall'), path: '/fake-call' }
  ];

  const adminItems = [
    { name: t('nav.admin'), path: '/admin' }
  ];

  return (
    <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center space-x-2">
              <SheGuardLogo className="w-10 h-10" />
              <span className="text-xl font-bold text-gray-800 dark:text-white">SheGuard</span>
            </Link>
          </div>

          {/* Desktop Navigation - icons row with Dashboard text */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/dashboard"
              className={`px-3 py-2 rounded-md text-sm font-semibold transition-colors ${
                location.pathname === '/dashboard'
                  ? 'text-rose-600 bg-rose-50'
                  : 'text-gray-700 hover:text-rose-600 hover:bg-rose-50'
              }`}
            >
              Dashboard
            </Link>

            <Link to="/guardian" className="p-2 rounded-lg hover:bg-gray-100 text-rose-500" title="Guardians">
              <Users className="w-5 h-5" />
            </Link>
            <Link to="/check-in" className="p-2 rounded-lg hover:bg-gray-100 text-orange-500" title="Check-in & Auto-SOS">
              <Clock3 className="w-5 h-5" />
            </Link>
            <Link to="/safe-zones" className="p-2 rounded-lg hover:bg-gray-100 text-blue-600" title="Safety Path Advisor">
              <ShieldIcon className="w-5 h-5" />
            </Link>
            <Link to="/offline-sos" className="p-2 rounded-lg hover:bg-gray-100 text-indigo-600" title="Offline SOS">
              <WifiOff className="w-5 h-5" />
            </Link>
            <Link to="/incident-recording" className="p-2 rounded-lg hover:bg-gray-100 text-purple-600" title="Incident Recording">
              <Camera className="w-5 h-5" />
            </Link>
            <Link to="/fake-call" className="p-2 rounded-lg hover:bg-gray-100 text-pink-600" title="Fake Call">
              <PhoneCall className="w-5 h-5" />
            </Link>
            <Link to="/chat" className="p-2 rounded-lg hover:bg-gray-100 text-blue-600" title="AI Chat Bot">
              <Bot className="w-5 h-5" />
            </Link>
            <Link to="/danger-zones" className="p-2 rounded-lg hover:bg-gray-100 text-purple-600" title="Legal & Emotional Support">
              <Scale className="w-5 h-5" />
            </Link>
            <Link to="/disguise" className="p-2 rounded-lg hover:bg-gray-100 text-gray-700" title="Disguise Mode">
              <Eye className="w-5 h-5" />
            </Link>

            {/* Emergency mic pill */}
            <Link to="/voice" className="ml-2 inline-flex items-center justify-center w-10 h-10 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 shadow-sm" title="Voice Command">
              <Mic className="w-5 h-5" />
            </Link>
          </div>

          {/* Profile Dropdown */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-purple-600 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.span>
                )}
              </button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 max-h-96 overflow-hidden"
                  >
                    <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-purple-600 hover:text-purple-800 flex items-center"
                        >
                          <CheckCheck className="w-3 h-3 mr-1" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="overflow-y-auto max-h-80">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                          <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
                          <p className="text-sm">No notifications</p>
                        </div>
                      ) : (
                        notifications.map(notif => (
                          <div
                            key={notif.id}
                            onClick={() => !notif.is_read && markAsRead(notif.id)}
                            className={`p-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                              !notif.is_read ? 'bg-purple-50/30' : ''
                            }`}
                          >
                            <div className="flex items-start space-x-2">
                              <div className="flex-1">
                                <p className="text-sm font-semibold text-gray-900">
                                  {notif.title}
                                  {!notif.is_read && <span className="ml-2 w-2 h-2 bg-purple-600 rounded-full inline-block"></span>}
                                </p>
                                <p className="text-xs text-gray-600 mt-1">{notif.message}</p>
                                <p className="text-xs text-gray-400 mt-1">{notif.time_ago}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <img
                  src={user?.avatar || 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face'}
                  alt="Profile"
                  className="w-8 h-8 rounded-full"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{user?.name}</span>
              </button>

              {showProfile && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1"
                >
                  <Link
                    to="/profile"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => setShowProfile(false)}
                  >
                    <User className="w-4 h-4 mr-2" />
                    {t('nav.profile')}
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => setShowProfile(false)}
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    {t('nav.settings')}
                  </Link>
                  <hr className="my-1" />
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    {t('nav.signOut')}
                  </button>
                </motion.div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-purple-600 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="md:hidden bg-white border-t border-gray-200"
        >
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'text-purple-600 bg-purple-50'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                }`}
                onClick={() => setIsOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            {user?.role === 'admin' && adminItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  location.pathname === item.path
                    ? 'text-purple-600 bg-purple-50'
                    : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                }`}
                onClick={() => setIsOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <hr className="my-2" />
            <Link
              to="/profile"
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-purple-600 hover:bg-purple-50"
              onClick={() => setIsOpen(false)}
            >
              Profile
            </Link>
            <Link
              to="/settings"
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-600 hover:text-purple-600 hover:bg-purple-50"
              onClick={() => setIsOpen(false)}
            >
              Settings
            </Link>
            <button
              onClick={handleLogout}
              className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50"
            >
              Sign Out
            </button>
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;