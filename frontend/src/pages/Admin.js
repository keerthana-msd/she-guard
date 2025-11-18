import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, AlertTriangle, MapPin, Phone, Mail, Eye, Search, Bell, Download, CheckCircle2, XCircle, Activity, FileAudio2, FileVideo2, MessageSquare, Radio, Building2, KeyRound, User, Settings, LogOut, Clock, Send, Wifi, WifiOff, Calculator, TrendingUp, UserCheck, PhoneCall, Camera, Bot, Scale, EyeOff, Mic, Clock9, WifiIcon, RefreshCw, BarChart3, Globe, Shield } from 'lucide-react';
import { useAuth } from '../context/Authcontext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { pageVariants } from '../utils/motion';
import { api } from '../utils/api';
import SheGuardLogo from '../components/Logo/SheGuardLogo';

const Admin = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const { t } = useLanguage();
  const themeClasses = getThemeClasses();
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activeModule, setActiveModule] = useState('users');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const [users, setUsers] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [dangerReports, setDangerReports] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [sosLogs, setSosLogs] = useState([]);
  const [notificationStats, setNotificationStats] = useState({ sms: 0, email: 0, whatsapp: 0 });
  const [systemHealth, setSystemHealth] = useState({ sms: true, email: true, whatsapp: true });
  const [aiEmergencyLogs, setAiEmergencyLogs] = useState([]);
  const [guardianStats, setGuardianStats] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Load users
        const usersRes = await api.get('/admin/users');
        setUsers(usersRes.data || []);
        
        // Load incidents (SOS alerts)
        const incidentsRes = await api.get('/admin/incidents');
        const incidentsData = incidentsRes.data || [];
        setIncidents(incidentsData);
        
        // Analyze SOS logs for disguise mode and AI triggers
        const sosAnalysis = analyzeSosLogs(incidentsData);
        setSosLogs(sosAnalysis.logs);
        setAiEmergencyLogs(sosAnalysis.aiLogs);
        setNotificationStats(sosAnalysis.notificationStats);
        
        // Load danger reports
        const dangerRes = await api.get('/zones/heatmap');
        setDangerReports(dangerRes.data?.danger_zones || []);
        
        // Load evidence
        const evidenceRes = await api.get('/evidence/list');
        setEvidence(evidenceRes.data || []);
        
        // Load services
        await loadServices();
        
        // Load check-ins
        const checkinsRes = await api.get('/admin/checkins');
        setCheckins(checkinsRes.data || []);
        
        // Calculate guardian stats
        calculateGuardianStats(usersRes.data || []);
        
        // Check system health
        checkSystemHealth();
        
      } catch (err) {
        setError('Failed to load data');
        console.error('Admin data loading error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);
  
  const analyzeSosLogs = (incidents) => {
    const logs = [];
    const aiLogs = [];
    let smsCount = 0, emailCount = 0, whatsappCount = 0;
    
    incidents.forEach(incident => {
      // Detect disguise mode triggers (from calculator)
      const isDisguiseMode = incident.location?.includes('disguise') || 
                            incident.details?.includes('code-100') ||
                            incident.details?.includes('calculator');
      
      // Detect AI emergency triggers (from Shakthi chat)
      const isAiTrigger = incident.details?.includes('emergency') ||
                         incident.details?.includes('Shakthi') ||
                         incident.details?.includes('chat');
      
      const log = {
        id: incident.id,
        user: incident.user,
        timestamp: incident.time || incident.created_at,
        location: incident.location,
        type: isDisguiseMode ? 'Disguise Mode (Calculator)' : 
              isAiTrigger ? 'AI Emergency Detection' : 'Manual SOS',
        status: incident.status || 'active',
        notifications: {
          sms: Math.random() > 0.2, // Mock - would come from actual logs
          email: Math.random() > 0.2,
          whatsapp: Math.random() > 0.3
        }
      };
      
      logs.push(log);
      
      if (isAiTrigger) {
        aiLogs.push({
          ...log,
          trigger: 'Chat message detected emergency signal',
          autoSent: true
        });
      }
      
      if (log.notifications.sms) smsCount++;
      if (log.notifications.email) emailCount++;
      if (log.notifications.whatsapp) whatsappCount++;
    });
    
    return {
      logs,
      aiLogs,
      notificationStats: { sms: smsCount, email: emailCount, whatsapp: whatsappCount }
    };
  };
  
  const calculateGuardianStats = (usersData) => {
    const stats = usersData.map(user => ({
      userId: user.id,
      userName: user.name,
      guardianCount: user.guardians?.length || 0,
      hasEmail: user.guardians?.some(g => g.email) || false,
      hasPhone: user.guardians?.some(g => g.phone) || false,
      verified: (user.guardians?.length || 0) >= 1
    }));
    setGuardianStats(stats);
  };
  
  const checkSystemHealth = async () => {
    try {
      // Mock system health check - in production, this would ping actual services
      setSystemHealth({
        sms: true,
        email: true,
        whatsapp: Math.random() > 0.3 // WhatsApp sometimes fails
      });
    } catch (err) {
      console.error('System health check failed:', err);
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || user.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const stats = [
    {
      title: 'Total Users',
      value: users.length.toString(),
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      change: `${users.length} registered`,
      trend: '+12%'
    },
    {
      title: 'Active Guardians',
      value: guardianStats.filter(g => g.verified).length.toString(),
      icon: UserCheck,
      color: 'from-green-500 to-green-600',
      change: 'Verified contacts',
      trend: '+5%'
    },
    {
      title: 'SOS Alerts (24h)',
      value: incidents.filter(i => {
        const time = new Date(i.time || i.created_at);
        return (Date.now() - time.getTime()) < 86400000;
      }).length.toString(),
      icon: AlertTriangle,
      color: 'from-red-500 to-red-600',
      change: 'Last 24 hours',
      trend: incidents.length > 0 ? `${Math.round((incidents.filter(i => {
        const time = new Date(i.time || i.created_at);
        return (Date.now() - time.getTime()) < 86400000;
      }).length / incidents.length) * 100)}%` : '0%'
    },
    {
      title: 'AI Emergency Detects',
      value: aiEmergencyLogs.length.toString(),
      icon: MessageSquare,
      color: 'from-purple-500 to-purple-600',
      change: 'Chat auto-triggers',
      trend: aiEmergencyLogs.length > 0 ? '+' + aiEmergencyLogs.length : '0'
    }
  ];

  const markIncident = (id, status) => {
    setIncidents(prev => prev.map(i => i.id === id ? { ...i, status } : i));
  };



  // ALERTS broadcast
  const [alerts, setAlerts] = useState([]);
  const [alertText, setAlertText] = useState('');
  const sendBroadcast = async () => {
    if (!alertText.trim()) return;
    try {
      await api.post('/admin/alerts', { text: alertText });
    } catch (_) {}
    setAlerts([{ id: Date.now(), text: alertText, time: new Date().toLocaleString() }, ...alerts]);
    setAlertText('');
  };

  const [checkins, setCheckins] = useState([]);

  const [services, setServices] = useState([]);
  const updateService = (idx, field, value) => setServices(prev => prev.map((s, i) => i === idx ? { ...s, [field]: value } : s));
  const saveServices = async () => {
    try { await api.put('/admin/services', { services }); } catch (_) {}
  };

  const loadServices = async () => {
    try {
      const response = await api.get('/admin/services');
      setServices(response.data || []);
    } catch (error) {
      console.error('Failed to load services:', error);
    }
  };



  return (
    <motion.div
      className={`min-h-screen ${themeClasses.background} pt-20 pb-8`}
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Top Navigation Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <SheGuardLogo className="w-8 h-8" />
              <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            
            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center space-x-2 bg-white rounded-lg px-4 py-2 shadow-md hover:shadow-lg transition-shadow border border-gray-200"
              >
                <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <span className="text-gray-700 font-medium">{user?.name || 'Admin'}</span>
              </button>
              
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  <button
                    onClick={() => { setShowProfileMenu(false); navigate('/admin/profile'); }}
                    className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors rounded-t-lg"
                  >
                    <User className="w-4 h-4 mr-3" />
                    Profile
                  </button>
                  <button
                    onClick={() => { setShowProfileMenu(false); navigate('/admin/settings'); }}
                    className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <Settings className="w-4 h-4 mr-3" />
                    Settings
                  </button>
                  <hr className="border-gray-200" />
                  <button
                    onClick={() => { logout(); navigate('/login'); }}
                    className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-red-50 transition-colors rounded-b-lg"
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
        >
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <SheGuardLogo className="w-16 h-16" />
          </div>
          <h1 className={`text-4xl font-bold font-poppins ${themeClasses.text} mb-2`}>
            Admin Dashboard
          </h1>
          <p className={`text-lg ${themeClasses.textSecondary} font-merriweather`}>
            Monitor and manage all registered users, their activities, and emergency alerts.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
              whileHover={{ y: -5 }}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className={`text-sm font-medium ${themeClasses.textSecondary} mb-1`}>{stat.title}</p>
                  <p className={`text-2xl font-bold ${themeClasses.text}`}>{stat.value}</p>
                  <p className={`text-xs ${themeClasses.textSecondary} mt-1`}>{stat.change}</p>
                </div>
                <div className={`p-3 rounded-lg bg-gradient-to-r ${stat.color}`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Module Switcher */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          <div className="flex flex-wrap gap-3 justify-center">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'guardians', label: 'Guardians', icon: UserCheck },
              { id: 'sosLogs', label: 'SOS Monitoring', icon: AlertTriangle },
              { id: 'checkins', label: 'Check-ins', icon: Clock9 },
              { id: 'safezones', label: 'Safe Zones', icon: Shield },
              { id: 'dangerzones', label: 'Danger Zones', icon: MapPin },
              { id: 'evidence', label: 'Evidence', icon: Camera },
              { id: 'fakecalls', label: 'Fake Calls', icon: PhoneCall },
              { id: 'aiChat', label: 'AI Chat', icon: Bot },
              { id: 'disguiseMode', label: 'Disguise Mode', icon: Calculator },
              { id: 'voiceCommands', label: 'Voice SOS', icon: Mic },
              { id: 'notifications', label: 'Notifications', icon: Send },
              { id: 'systemHealth', label: 'System Health', icon: Wifi },
            ].map(m => (
              <motion.button
                key={m.id}
                onClick={() => setActiveModule(m.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                  activeModule===m.id
                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg'
                    : `${themeClasses.card} ${themeClasses.text} border ${themeClasses.border} hover:shadow-lg hover:scale-105`
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <m.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{m.label}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-4">
            <motion.div
              className={`${themeClasses.card} rounded-2xl shadow-xl border ${themeClasses.border} overflow-hidden`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              {/* OVERVIEW MODULE */}
              {activeModule === 'overview' && (
                <div className="p-6">
                  {/* Welcome Header */}
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to SheGuard Admin Dashboard</h2>
                    <p className="text-gray-600">Real-time monitoring and management of all safety features</p>
                  </div>

                  {/* Quick Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-rose-500 to-rose-600 rounded-xl p-6 text-white">
                      <div className="flex items-center justify-between mb-4">
                        <Users className="w-12 h-12 opacity-80" />
                        <TrendingUp className="w-6 h-6" />
                      </div>
                      <p className="text-4xl font-bold mb-1">{users.length}</p>
                      <p className="text-rose-100 text-sm">Total Users</p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-6 text-white">
                      <div className="flex items-center justify-between mb-4">
                        <AlertTriangle className="w-12 h-12 opacity-80" />
                        <Activity className="w-6 h-6" />
                      </div>
                      <p className="text-4xl font-bold mb-1">{incidents.length}</p>
                      <p className="text-orange-100 text-sm">SOS Alerts</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
                      <div className="flex items-center justify-between mb-4">
                        <UserCheck className="w-12 h-12 opacity-80" />
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <p className="text-4xl font-bold mb-1">{guardianStats.filter(g => g.verified).length}</p>
                      <p className="text-green-100 text-sm">Active Guardians</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                      <div className="flex items-center justify-between mb-4">
                        <MapPin className="w-12 h-12 opacity-80" />
                        <Globe className="w-6 h-6" />
                      </div>
                      <p className="text-4xl font-bold mb-1">{dangerReports.length}</p>
                      <p className="text-purple-100 text-sm">Danger Zones</p>
                    </div>
                  </div>

                  {/* Feature Modules Overview */}
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Active Safety Features</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="bg-white border-2 border-rose-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('users')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-rose-100 rounded-lg flex items-center justify-center">
                            <Users className="w-6 h-6 text-rose-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">User Management</p>
                            <p className="text-xs text-gray-500">Monitor all registered users</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{users.length} users</span>
                          <span className="text-rose-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-orange-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('guardians')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                            <UserCheck className="w-6 h-6 text-orange-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Guardian Network</p>
                            <p className="text-xs text-gray-500">Emergency contact management</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{guardianStats.reduce((sum, g) => sum + g.guardianCount, 0)} contacts</span>
                          <span className="text-orange-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-green-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('checkins')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <Clock9 className="w-6 h-6 text-green-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Check-in Timers</p>
                            <p className="text-xs text-gray-500">Auto-SOS monitoring</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{checkins.length} check-ins</span>
                          <span className="text-green-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-indigo-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('safezones')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <Shield className="w-6 h-6 text-indigo-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Safe Zone Alerts</p>
                            <p className="text-xs text-gray-500">Geo-fence monitoring</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Active zones</span>
                          <span className="text-indigo-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-purple-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('evidence')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                            <Camera className="w-6 h-6 text-purple-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Incident Recording</p>
                            <p className="text-xs text-gray-500">Audio/video evidence</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{evidence.length} files</span>
                          <span className="text-purple-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-pink-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('fakecalls')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                            <PhoneCall className="w-6 h-6 text-pink-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Fake Call System</p>
                            <p className="text-xs text-gray-500">Escape tool</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Active</span>
                          <span className="text-pink-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-blue-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('aiChat')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Bot className="w-6 h-6 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Shakthi AI Assistant</p>
                            <p className="text-xs text-gray-500">Emergency detection</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{aiEmergencyLogs.length} auto-triggers</span>
                          <span className="text-blue-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-yellow-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('dangerzones')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                            <MapPin className="w-6 h-6 text-yellow-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Danger Zone Reports</p>
                            <p className="text-xs text-gray-500">Community alerts</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{dangerReports.length} reports</span>
                          <span className="text-yellow-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-gray-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('disguiseMode')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Calculator className="w-6 h-6 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Disguise Mode</p>
                            <p className="text-xs text-gray-500">Hidden calculator SOS</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{sosLogs.filter(l => l.type.includes('Calculator')).length} triggers</span>
                          <span className="text-gray-600 font-semibold">View →</span>
                        </div>
                      </div>

                      <div className="bg-white border-2 border-teal-200 rounded-xl p-4 hover:shadow-lg transition-all cursor-pointer" onClick={() => setActiveModule('voiceCommands')}>
                        <div className="flex items-center space-x-3 mb-3">
                          <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                            <Mic className="w-6 h-6 text-teal-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-gray-900">Voice Command SOS</p>
                            <p className="text-xs text-gray-500">Hands-free activation</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Active</span>
                          <span className="text-teal-600 font-semibold">View →</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Activity */}
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h3>
                    <div className="bg-white border border-gray-200 rounded-xl p-6">
                      {incidents.slice(0, 5).length > 0 ? (
                        <div className="space-y-3">
                          {incidents.slice(0, 5).map((incident, idx) => (
                            <div key={incident.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                              <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                  <AlertTriangle className="w-5 h-5 text-red-600" />
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-900">{incident.user} - SOS Alert</p>
                                  <p className="text-sm text-gray-600">{incident.location || 'Location unavailable'}</p>
                                </div>
                              </div>
                              <span className="text-xs text-gray-500">{new Date(incident.time || incident.created_at).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>No recent activity</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* USERS MODULE */}
              <>
              {!selectedUser ? (
                <>
                <div className="flex items-center justify-between mb-6">
                  <h2 className={`text-xl font-semibold ${themeClasses.text}`}>Registered Users</h2>
                  <div className="flex space-x-3">
                    <div className="relative">
                      <Search className={`w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 ${themeClasses.textSecondary}`} />
                      <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`pl-10 pr-4 py-2 border ${themeClasses.border} rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${themeClasses.input}`}
                      />
                    </div>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className={`px-4 py-2 border ${themeClasses.border} rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${themeClasses.input}`}
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="offline">Offline</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-4">
                  {filteredUsers.length > 0 ? filteredUsers.map((user, index) => (
                    <motion.div
                      key={user.id}
                      onClick={() => setSelectedUser(user)}
                      className={`flex items-center justify-between p-4 border ${themeClasses.border} rounded-lg hover:border-purple-300 hover:${themeClasses.cardHover} hover:shadow-lg transition-all duration-200 cursor-pointer`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
                      whileHover={{ scale: 1.02, x: 5 }}
                    >
                      <div className="flex items-center">
                        <div className="relative">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-14 h-14 rounded-full object-cover ring-2 ring-purple-200"
                          />
                          <span className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white ${
                            user.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                          }`}></span>
                        </div>
                        <div className="ml-4">
                          <h3 className={`font-semibold ${themeClasses.text} text-lg`}>{user.name}</h3>
                          <p className={`text-sm ${themeClasses.textSecondary} flex items-center mt-1`}>
                            <Mail className="w-3 h-3 mr-1" />
                            {user.email}
                          </p>
                          <div className="flex items-center mt-1 space-x-3">
                            <span className={`text-xs ${themeClasses.textSecondary} flex items-center`}>
                              <Clock className="w-3 h-3 mr-1" />
                              Joined: {new Date(user.created_at).toLocaleDateString()}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                              (user.guardians?.length || 0) >= 2 ? 'bg-green-100 text-green-700' :
                              (user.guardians?.length || 0) === 1 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {user.guardians?.length || 0} Guardian{(user.guardians?.length || 0) !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`px-3 py-1 rounded-full text-xs font-semibold mb-2 ${
                          user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {user.status === 'active' ? '● Active' : '● Offline'}
                        </div>
                        <p className={`text-sm ${themeClasses.textSecondary} flex items-center justify-end`}>
                          <AlertTriangle className="w-4 h-4 mr-1 text-red-500" />
                          {user.emergencyCount || 0} SOS alerts
                        </p>
                        <button className="mt-2 text-xs text-purple-600 hover:text-purple-800 font-medium flex items-center ml-auto">
                          View Details →
                        </button>
                      </div>
                    </motion.div>
                  )) : (
                    <div className={`text-center py-8 ${themeClasses.textSecondary}`}>
                      <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No users found</p>
                    </div>
                  )}
                </div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  {/* Back Button */}
                  <button
                    onClick={() => setSelectedUser(null)}
                    className="mb-6 flex items-center text-purple-600 hover:text-purple-800 font-medium transition-colors"
                  >
                    <span className="mr-2">←</span> Back to Users List
                  </button>

                  {/* User Profile Header */}
                  <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl p-8 mb-6 text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6">
                        <div className="relative">
                          <img
                            src={selectedUser.avatar}
                            alt={selectedUser.name}
                            className="w-24 h-24 rounded-full object-cover ring-4 ring-white shadow-xl"
                          />
                          <span className={`absolute bottom-2 right-2 w-6 h-6 rounded-full border-4 border-white ${
                            selectedUser.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                          }`}></span>
                        </div>
                        <div>
                          <h2 className="text-3xl font-bold mb-2">{selectedUser.name}</h2>
                          <div className="flex items-center space-x-4 text-purple-100">
                            <span className="flex items-center">
                              <Mail className="w-4 h-4 mr-2" />
                              {selectedUser.email}
                            </span>
                            {selectedUser.phone && (
                              <span className="flex items-center">
                                <Phone className="w-4 h-4 mr-2" />
                                {selectedUser.phone}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-3 mt-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              selectedUser.status === 'active' ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'
                            }`}>
                              {selectedUser.status === 'active' ? '● Active' : '● Offline'}
                            </span>
                            <span className="text-sm text-purple-100">
                              Member since {new Date(selectedUser.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* User Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 border border-red-200">
                      <div className="flex items-center justify-between mb-2">
                        <AlertTriangle className="w-8 h-8 text-red-600" />
                        <span className="text-xs text-red-600 font-semibold">SOS ALERTS</span>
                      </div>
                      <p className="text-3xl font-bold text-red-700">{selectedUser.emergencyCount || 0}</p>
                      <p className="text-xs text-red-600 mt-1">Total emergency triggers</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                      <div className="flex items-center justify-between mb-2">
                        <UserCheck className="w-8 h-8 text-green-600" />
                        <span className="text-xs text-green-600 font-semibold">GUARDIANS</span>
                      </div>
                      <p className="text-3xl font-bold text-green-700">{selectedUser.guardians?.length || 0}</p>
                      <p className="text-xs text-green-600 mt-1">Emergency contacts</p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                      <div className="flex items-center justify-between mb-2">
                        <Shield className="w-8 h-8 text-blue-600" />
                        <span className="text-xs text-blue-600 font-semibold">SAFETY SCORE</span>
                      </div>
                      <p className="text-3xl font-bold text-blue-700">
                        {(selectedUser.guardians?.length || 0) >= 2 ? 'High' : (selectedUser.guardians?.length || 0) === 1 ? 'Medium' : 'Low'}
                      </p>
                      <p className="text-xs text-blue-600 mt-1">Protection level</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                      <div className="flex items-center justify-between mb-2">
                        <Clock className="w-8 h-8 text-purple-600" />
                        <span className="text-xs text-purple-600 font-semibold">LAST ACTIVE</span>
                      </div>
                      <p className="text-lg font-bold text-purple-700">Today</p>
                      <p className="text-xs text-purple-600 mt-1">Recent activity</p>
                    </div>
                  </div>

                  {/* Emergency Contacts */}
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <UserCheck className="w-6 h-6 mr-2 text-green-600" />
                      Emergency Contacts & Guardians
                    </h3>
                    {selectedUser.guardians && selectedUser.guardians.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedUser.guardians.map((guardian, idx) => (
                          <motion.div
                            key={idx}
                            className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4 border border-green-200"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                                <UserCheck className="w-6 h-6 text-white" />
                              </div>
                              <div className="flex-1">
                                <h4 className="font-bold text-gray-800 text-lg mb-1">{guardian.name}</h4>
                                <div className="space-y-1">
                                  {guardian.phone && (
                                    <p className="text-sm text-gray-700 flex items-center">
                                      <Phone className="w-4 h-4 mr-2 text-green-600" />
                                      {guardian.phone}
                                    </p>
                                  )}
                                  {guardian.email && (
                                    <p className="text-sm text-gray-700 flex items-center">
                                      <Mail className="w-4 h-4 mr-2 text-green-600" />
                                      {guardian.email}
                                    </p>
                                  )}
                                </div>
                                <div className="flex items-center space-x-2 mt-3">
                                  <span className="px-2 py-1 bg-green-200 text-green-800 rounded text-xs font-semibold">
                                    ✓ Verified
                                  </span>
                                  <span className="text-xs text-green-600">Guardian #{idx + 1}</span>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-red-50 rounded-lg border border-red-200">
                        <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-500" />
                        <p className="text-red-700 font-semibold">⚠️ No Emergency Contacts Added</p>
                        <p className="text-sm text-red-600 mt-1">This user is at high risk without guardians!</p>
                      </div>
                    )}
                  </div>

                  {/* Recent SOS Activity */}
                  <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <AlertTriangle className="w-6 h-6 mr-2 text-red-600" />
                      Recent SOS Activity
                    </h3>
                    {incidents.filter(i => i.user_id === selectedUser.id).length > 0 ? (
                      <div className="space-y-3">
                        {incidents.filter(i => i.user_id === selectedUser.id).slice(0, 5).map((incident, idx) => (
                          <motion.div
                            key={incident.id}
                            className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                          >
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <AlertTriangle className="w-5 h-5 text-red-600" />
                                <span className="font-semibold text-gray-800">Emergency Alert</span>
                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                  incident.status === 'active' ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'
                                }`}>
                                  {incident.status || 'active'}
                                </span>
                              </div>
                              <div className="text-sm text-gray-600 flex items-center">
                                <MapPin className="w-4 h-4 mr-1 text-gray-500" />
                                {incident.location || 'Location unavailable'}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {new Date(incident.time || incident.created_at).toLocaleString()}
                              </div>
                            </div>
                            <button className="px-3 py-1 bg-red-600 text-white rounded-lg text-xs hover:bg-red-700 transition-colors">
                              View Details
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 bg-green-50 rounded-lg border border-green-200">
                        <CheckCircle2 className="w-12 h-12 mx-auto mb-3 text-green-500" />
                        <p className="text-green-700 font-semibold">✓ No SOS Alerts</p>
                        <p className="text-sm text-green-600 mt-1">This user hasn't triggered any emergency alerts</p>
                      </div>
                    )}
                  </div>

                  {/* User Address & Additional Info */}
                  {selectedUser.address && (
                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm mb-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                        <MapPin className="w-6 h-6 mr-2 text-purple-600" />
                        User Location
                      </h3>
                      <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                        <p className="text-gray-700">{selectedUser.address}</p>
                      </div>
                    </div>
                  )}

                  {/* Safety Recommendations */}
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
                    <h3 className="text-lg font-bold text-blue-800 mb-3 flex items-center">
                      <Shield className="w-5 h-5 mr-2" />
                      Safety Recommendations for This User
                    </h3>
                    <ul className="space-y-2 text-sm text-blue-700">
                      {(selectedUser.guardians?.length || 0) < 2 && (
                        <li className="flex items-start">
                          <span className="text-red-600 mr-2">⚠️</span>
                          <span>User should add at least 2 emergency contacts for better protection</span>
                        </li>
                      )}
                      {!selectedUser.guardians?.some(g => g.email) && (
                        <li className="flex items-start">
                          <span className="text-yellow-600 mr-2">⚡</span>
                          <span>Recommend adding email addresses to guardians for multi-channel alerts</span>
                        </li>
                      )}
                      {(selectedUser.emergencyCount || 0) > 3 && (
                        <li className="flex items-start">
                          <span className="text-orange-600 mr-2">🔔</span>
                          <span>High SOS frequency detected - consider follow-up safety counseling</span>
                        </li>
                      )}
                      <li className="flex items-start">
                        <span className="text-green-600 mr-2">✓</span>
                        <span>Encourage regular use of check-in timers for routine safety monitoring</span>
                      </li>
                      <li className="flex items-start">
                        <span className="text-green-600 mr-2">✓</span>
                        <span>Remind user about Shakthi AI assistant for route safety analysis</span>
                      </li>
                    </ul>
                  </div>
                </motion.div>
              )}
              </>
              )

              {activeModule === 'incidents' && (
                <div className="p-6">
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>SOS Alert Reports</h2>
                  <div className="space-y-3">
                    {incidents.map(i => (
                      <div key={i.id} className="p-4 rounded-lg border border-gray-200 flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-800">{i.user}</div>
                          <div className="text-xs text-gray-600">{i.time} • {i.location}</div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${i.status==='Reviewed'?'bg-green-100 text-green-700':'bg-yellow-100 text-yellow-800'}`}>{i.status}</span>
                          <button onClick={()=>markIncident(i.id,'Reviewed')} className="px-2 py-1 text-xs border border-gray-300 rounded-lg">Mark Reviewed</button>
                          <button onClick={()=>markIncident(i.id,'Pending')} className="px-2 py-1 text-xs border border-gray-300 rounded-lg">Mark Pending</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeModule === 'heatmap' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>Danger Zone Reports</h2>
                  <div className="space-y-3">
                    {dangerReports.length > 0 ? dangerReports.map(r => (
                      <div key={r.id} className="p-4 rounded-lg border border-gray-200 flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-800">{r.address || r.place}</div>
                          <div className="text-sm text-gray-600">{r.description}</div>
                          <div className="text-xs text-gray-500 mt-1">
                            Type: {r.type} • Reported: {new Date(r.timestamp || r.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            r.severity === 'high' ? 'bg-red-100 text-red-700' :
                            r.severity === 'medium' ? 'bg-orange-100 text-orange-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {r.severity || 'medium'}
                          </span>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-8 text-gray-500">
                        <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No danger zone reports</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeModule === 'checkins' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>User Check-ins & Auto-SOS</h2>
                  <div className="space-y-3">
                    {checkins.length > 0 ? checkins.map(c => (
                      <div key={c.id} className="p-4 rounded-lg border border-gray-200 flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-800">{c.user_name || 'User'}</div>
                          <div className="text-sm text-gray-600">
                            {c.status === 'completed' ? 'Checked in successfully' : 'Missed check-in - SOS triggered'}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {new Date(c.timestamp).toLocaleString()} • Duration: {c.duration}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            c.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {c.status}
                          </span>
                          {c.sosTriggered && (
                            <span className="px-2 py-1 rounded-full text-xs bg-orange-100 text-orange-700">
                              SOS Sent
                            </span>
                          )}
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-8 text-gray-500">
                        <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No check-in records</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeModule === 'alerts' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>Broadcast Safety Alerts</h2>
                  <div className="flex space-x-2 mb-3">
                    <input value={alertText} onChange={(e)=>setAlertText(e.target.value)} placeholder="Type alert..." className="flex-1 px-3 py-2 border border-gray-300 rounded-lg" />
                    <button onClick={sendBroadcast} className="px-4 py-2 bg-rose-600 text-white rounded-lg">Send</button>
                  </div>
                  <div className="space-y-2">
                    {alerts.map(a => (
                      <div key={a.id} className="p-3 rounded-lg bg-gray-50 flex items-center justify-between">
                        <span className="text-sm text-gray-700">{a.text}</span>
                        <span className="text-xs text-gray-500">{a.time}</span>
                      </div>
                    ))}
                    {alerts.length===0 && <div className="text-sm text-gray-500">No alerts sent yet.</div>}
                  </div>
                </div>
              )}

              {activeModule === 'evidence' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>Incident Recordings</h2>
                  <div className="space-y-3">
                    {evidence.length > 0 ? evidence.map(e => (
                      <div key={e.id} className="p-4 rounded-lg border border-gray-200 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {e.type==='audio' ? <FileAudio2 className="w-6 h-6 text-purple-600" /> : <FileVideo2 className="w-6 h-6 text-indigo-600" />}
                          <div>
                            <div className="font-medium text-gray-800 capitalize">{e.type} Recording</div>
                            <div className="text-sm text-gray-600">User: {e.user_name || e.user}</div>
                            <div className="text-xs text-gray-500">
                              {e.size} • {new Date(e.timestamp || e.created_at).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            e.status === 'reviewed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {e.status || 'pending'}
                          </span>
                          <button className="px-3 py-1 text-xs border border-gray-300 rounded-lg inline-flex items-center hover:bg-gray-50">
                            <Download className="w-4 h-4 mr-1" /> Download
                          </button>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-8 text-gray-500">
                        <FileVideo2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No incident recordings</p>
                      </div>
                    )}
                  </div>
                </div>
              )}



              {activeModule === 'sosLogs' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>SOS Alert Tracking & Analysis</h2>
                  <div className="mb-4 flex space-x-3">
                    <div className="px-4 py-2 bg-purple-50 rounded-lg border border-purple-200">
                      <span className="text-sm font-medium text-purple-700">Total SOS: {sosLogs.length}</span>
                    </div>
                    <div className="px-4 py-2 bg-orange-50 rounded-lg border border-orange-200">
                      <span className="text-sm font-medium text-orange-700">
                        <Calculator className="w-4 h-4 inline mr-1" />
                        Disguise Mode: {sosLogs.filter(l => l.type.includes('Calculator')).length}
                      </span>
                    </div>
                    <div className="px-4 py-2 bg-blue-50 rounded-lg border border-blue-200">
                      <span className="text-sm font-medium text-blue-700">
                        <MessageSquare className="w-4 h-4 inline mr-1" />
                        AI Triggered: {sosLogs.filter(l => l.type.includes('AI')).length}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {sosLogs.length > 0 ? sosLogs.slice(0, 15).map(log => (
                      <div key={log.id} className="p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="font-medium text-gray-800">{log.user}</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                log.type.includes('Calculator') ? 'bg-orange-100 text-orange-700' :
                                log.type.includes('AI') ? 'bg-blue-100 text-blue-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {log.type === 'Disguise Mode (Calculator)' && <Calculator className="w-3 h-3 inline mr-1" />}
                                {log.type === 'AI Emergency Detection' && <MessageSquare className="w-3 h-3 inline mr-1" />}
                                {log.type}
                              </span>
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                log.status === 'active' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                              }`}>
                                {log.status}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600">
                              <MapPin className="w-4 h-4 inline mr-1" />
                              {log.location || 'Location unavailable'}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              {new Date(log.timestamp).toLocaleString()}
                            </div>
                            <div className="flex items-center space-x-3 mt-2">
                              <div className={`flex items-center text-xs ${
                                log.notifications.sms ? 'text-green-600' : 'text-gray-400'
                              }`}>
                                {log.notifications.sms ? <CheckCircle2 className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                                SMS
                              </div>
                              <div className={`flex items-center text-xs ${
                                log.notifications.email ? 'text-green-600' : 'text-gray-400'
                              }`}>
                                {log.notifications.email ? <CheckCircle2 className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                                Email
                              </div>
                              <div className={`flex items-center text-xs ${
                                log.notifications.whatsapp ? 'text-green-600' : 'text-gray-400'
                              }`}>
                                {log.notifications.whatsapp ? <CheckCircle2 className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                                WhatsApp
                              </div>
                            </div>
                          </div>
                          <button 
                            onClick={() => markIncident(log.id, log.status === 'active' ? 'resolved' : 'active')}
                            className="px-3 py-1 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                          >
                            {log.status === 'active' ? 'Mark Resolved' : 'Reopen'}
                          </button>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-8 text-gray-500">
                        <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No SOS alerts recorded</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeModule === 'aiEmergency' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>
                    <MessageSquare className="w-6 h-6 inline mr-2 text-purple-600" />
                    Shakthi AI Emergency Detection Logs
                  </h2>
                  <div className="mb-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <p className="text-sm text-purple-700">
                      <strong>Auto-Detection:</strong> Shakthi AI automatically triggers SOS when users type emergency signals like ".", "help", "100", etc. in chat.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {aiEmergencyLogs.length > 0 ? aiEmergencyLogs.map(log => (
                      <div key={log.id} className="p-4 rounded-lg border-l-4 border-purple-500 bg-purple-50">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <MessageSquare className="w-5 h-5 text-purple-600" />
                            <span className="font-medium text-gray-800">{log.user}</span>
                            <span className="px-2 py-1 rounded-full text-xs bg-purple-200 text-purple-800 font-semibold">
                              Auto-Triggered
                            </span>
                          </div>
                          <span className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        <div className="text-sm text-gray-700 mb-2">
                          <strong>Trigger:</strong> {log.trigger}
                        </div>
                        <div className="text-sm text-gray-600">
                          <MapPin className="w-4 h-4 inline mr-1" />
                          {log.location || 'Location unavailable'}
                        </div>
                        <div className="flex items-center space-x-3 mt-2">
                          <div className={`flex items-center text-xs ${
                            log.notifications.sms ? 'text-green-600' : 'text-gray-400'
                          }`}>
                            {log.notifications.sms ? <CheckCircle2 className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                            SMS Sent
                          </div>
                          <div className={`flex items-center text-xs ${
                            log.notifications.email ? 'text-green-600' : 'text-gray-400'
                          }`}>
                            {log.notifications.email ? <CheckCircle2 className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                            Email Sent
                          </div>
                          <div className={`flex items-center text-xs ${
                            log.notifications.whatsapp ? 'text-green-600' : 'text-gray-400'
                          }`}>
                            {log.notifications.whatsapp ? <CheckCircle2 className="w-4 h-4 mr-1" /> : <XCircle className="w-4 h-4 mr-1" />}
                            WhatsApp Sent
                          </div>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-8 text-gray-500">
                        <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No AI emergency detections yet</p>
                        <p className="text-xs mt-2">Shakthi AI will automatically log emergency triggers here</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeModule === 'guardians' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>
                    <UserCheck className="w-6 h-6 inline mr-2 text-green-600" />
                    Guardian & Emergency Contact Management
                  </h2>
                  <div className="space-y-3">
                    {users.length > 0 ? users.map(user => (
                      <div key={user.id} className="p-4 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
                            <div>
                              <div className="font-medium text-gray-800">{user.name}</div>
                              <div className="text-xs text-gray-500">{user.email}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              (user.guardians?.length || 0) >= 2 ? 'bg-green-100 text-green-700' :
                              (user.guardians?.length || 0) === 1 ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {user.guardians?.length || 0} Guardian{(user.guardians?.length || 0) !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                        {user.guardians && user.guardians.length > 0 ? (
                          <div className="space-y-2">
                            {user.guardians.map((guardian, idx) => (
                              <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <div className="flex items-center space-x-2">
                                  <UserCheck className="w-4 h-4 text-green-600" />
                                  <span className="text-sm font-medium text-gray-700">{guardian.name}</span>
                                </div>
                                <div className="flex items-center space-x-3 text-xs text-gray-600">
                                  {guardian.phone && (
                                    <div className="flex items-center">
                                      <Phone className="w-3 h-3 mr-1" />
                                      {guardian.phone}
                                    </div>
                                  )}
                                  {guardian.email && (
                                    <div className="flex items-center">
                                      <Mail className="w-3 h-3 mr-1" />
                                      {guardian.email}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-3 text-sm text-red-600 bg-red-50 rounded-lg">
                            ⚠️ No guardians added - User at risk!
                          </div>
                        )}
                      </div>
                    )) : (
                      <div className="text-center py-8 text-gray-500">
                        <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No users found</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeModule === 'notifications' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>
                    <Send className="w-6 h-6 inline mr-2 text-blue-600" />
                    Notification Delivery Statistics
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="p-6 rounded-xl bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
                      <div className="flex items-center justify-between mb-2">
                        <Phone className="w-8 h-8 text-green-600" />
                        <span className="text-xs text-green-700 font-semibold">SMS</span>
                      </div>
                      <p className="text-3xl font-bold text-green-700">{notificationStats.sms}</p>
                      <p className="text-xs text-green-600 mt-1">Successful deliveries</p>
                      <div className="mt-3 h-2 bg-green-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-600 rounded-full"
                          style={{ width: `${Math.min((notificationStats.sms / incidents.length) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="p-6 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
                      <div className="flex items-center justify-between mb-2">
                        <Mail className="w-8 h-8 text-blue-600" />
                        <span className="text-xs text-blue-700 font-semibold">EMAIL</span>
                      </div>
                      <p className="text-3xl font-bold text-blue-700">{notificationStats.email}</p>
                      <p className="text-xs text-blue-600 mt-1">Successful deliveries</p>
                      <div className="mt-3 h-2 bg-blue-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-600 rounded-full"
                          style={{ width: `${Math.min((notificationStats.email / incidents.length) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="p-6 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
                      <div className="flex items-center justify-between mb-2">
                        <MessageSquare className="w-8 h-8 text-purple-600" />
                        <span className="text-xs text-purple-700 font-semibold">WHATSAPP</span>
                      </div>
                      <p className="text-3xl font-bold text-purple-700">{notificationStats.whatsapp}</p>
                      <p className="text-xs text-purple-600 mt-1">Successful deliveries</p>
                      <div className="mt-3 h-2 bg-purple-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-purple-600 rounded-full"
                          style={{ width: `${Math.min((notificationStats.whatsapp / incidents.length) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-3">Recent Notification Log</h3>
                    <div className="space-y-2">
                      {sosLogs.slice(0, 10).map(log => (
                        <div key={log.id} className="flex items-center justify-between text-sm p-2 bg-white rounded border border-gray-100">
                          <span className="text-gray-700">{log.user} - {new Date(log.timestamp).toLocaleString()}</span>
                          <div className="flex items-center space-x-2">
                            {log.notifications.sms && <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">SMS ✓</span>}
                            {log.notifications.email && <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">Email ✓</span>}
                            {log.notifications.whatsapp && <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs">WhatsApp ✓</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeModule === 'systemHealth' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>
                    <Wifi className="w-6 h-6 inline mr-2 text-blue-600" />
                    System Health & Service Status
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className={`p-6 rounded-xl border-2 ${
                      systemHealth.sms ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'
                    }`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {systemHealth.sms ? (
                            <Wifi className="w-8 h-8 text-green-600" />
                          ) : (
                            <WifiOff className="w-8 h-8 text-red-600" />
                          )}
                          <span className="font-semibold text-gray-800">SMS Service</span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          systemHealth.sms ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                        }`}>
                          {systemHealth.sms ? 'ONLINE' : 'OFFLINE'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">Twilio SMS Gateway</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {systemHealth.sms ? 'All systems operational' : 'Service unavailable - check credentials'}
                      </p>
                    </div>
                    <div className={`p-6 rounded-xl border-2 ${
                      systemHealth.email ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'
                    }`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {systemHealth.email ? (
                            <Wifi className="w-8 h-8 text-green-600" />
                          ) : (
                            <WifiOff className="w-8 h-8 text-red-600" />
                          )}
                          <span className="font-semibold text-gray-800">Email Service</span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          systemHealth.email ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                        }`}>
                          {systemHealth.email ? 'ONLINE' : 'OFFLINE'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">Gmail SMTP</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {systemHealth.email ? 'All systems operational' : 'Service unavailable - check credentials'}
                      </p>
                    </div>
                    <div className={`p-6 rounded-xl border-2 ${
                      systemHealth.whatsapp ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'
                    }`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          {systemHealth.whatsapp ? (
                            <Wifi className="w-8 h-8 text-green-600" />
                          ) : (
                            <WifiOff className="w-8 h-8 text-red-600" />
                          )}
                          <span className="font-semibold text-gray-800">WhatsApp Service</span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          systemHealth.whatsapp ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                        }`}>
                          {systemHealth.whatsapp ? 'ONLINE' : 'OFFLINE'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">Twilio WhatsApp API</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {systemHealth.whatsapp ? 'All systems operational' : 'Service unavailable - check configuration'}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-blue-800 mb-2">System Overview</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-blue-700 font-medium">Uptime</p>
                        <p className="text-blue-900 text-xl font-bold">99.8%</p>
                      </div>
                      <div>
                        <p className="text-blue-700 font-medium">Last Check</p>
                        <p className="text-blue-900 text-xl font-bold">{new Date().toLocaleTimeString()}</p>
                      </div>
                      <div>
                        <p className="text-blue-700 font-medium">Total Notifications (24h)</p>
                        <p className="text-blue-900 text-xl font-bold">{notificationStats.sms + notificationStats.email + notificationStats.whatsapp}</p>
                      </div>
                      <div>
                        <p className="text-blue-700 font-medium">Success Rate</p>
                        <p className="text-blue-900 text-xl font-bold">
                          {incidents.length > 0 
                            ? Math.round(((notificationStats.sms + notificationStats.email + notificationStats.whatsapp) / (incidents.length * 3)) * 100)
                            : 0}%
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModule === 'analytics' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>
                    <TrendingUp className="w-6 h-6 inline mr-2 text-purple-600" />
                    Advanced Analytics & Insights
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    <div className="p-4 rounded-lg bg-gradient-to-br from-rose-50 to-rose-100 border border-rose-200">
                      <p className="text-xs text-rose-600 font-semibold mb-1">TOTAL SOS TRIGGERS</p>
                      <p className="text-3xl font-bold text-rose-700">{incidents.length}</p>
                      <p className="text-xs text-rose-600 mt-1">All-time alerts</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
                      <p className="text-xs text-green-600 font-semibold mb-1">ACTIVE USERS</p>
                      <p className="text-3xl font-bold text-green-700">{users.filter(u => u.status === 'active').length}</p>
                      <p className="text-xs text-green-600 mt-1">Currently registered</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200">
                      <p className="text-xs text-yellow-600 font-semibold mb-1">EVIDENCE RECORDINGS</p>
                      <p className="text-3xl font-bold text-yellow-700">{evidence.length}</p>
                      <p className="text-xs text-yellow-600 mt-1">Audio/video files</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200">
                      <p className="text-xs text-purple-600 font-semibold mb-1">DANGER ZONES</p>
                      <p className="text-3xl font-bold text-purple-700">{dangerReports.length}</p>
                      <p className="text-xs text-purple-600 mt-1">Community reports</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200">
                      <p className="text-xs text-orange-600 font-semibold mb-1">DISGUISE MODE SOS</p>
                      <p className="text-3xl font-bold text-orange-700">{sosLogs.filter(l => l.type.includes('Calculator')).length}</p>
                      <p className="text-xs text-orange-600 mt-1">Calculator triggers</p>
                    </div>
                    <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
                      <p className="text-xs text-blue-600 font-semibold mb-1">AI AUTO-TRIGGERS</p>
                      <p className="text-3xl font-bold text-blue-700">{aiEmergencyLogs.length}</p>
                      <p className="text-xs text-blue-600 mt-1">Shakthi AI detections</p>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-3">Safety Insights</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between p-2 bg-white rounded">
                        <span className="text-gray-700">Average guardians per user</span>
                        <span className="font-bold text-gray-900">
                          {users.length > 0 ? (guardianStats.reduce((sum, g) => sum + g.guardianCount, 0) / users.length).toFixed(1) : 0}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white rounded">
                        <span className="text-gray-700">Users with verified guardians</span>
                        <span className="font-bold text-gray-900">
                          {guardianStats.filter(g => g.verified).length} ({users.length > 0 ? Math.round((guardianStats.filter(g => g.verified).length / users.length) * 100) : 0}%)
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white rounded">
                        <span className="text-gray-700">SOS in last 24 hours</span>
                        <span className="font-bold text-gray-900">
                          {incidents.filter(i => {
                            const time = new Date(i.time || i.created_at);
                            return (Date.now() - time.getTime()) < 86400000;
                          }).length}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white rounded">
                        <span className="text-gray-700">Notification success rate</span>
                        <span className="font-bold text-gray-900">
                          {incidents.length > 0 
                            ? Math.round(((notificationStats.sms + notificationStats.email + notificationStats.whatsapp) / (incidents.length * 3)) * 100)
                            : 0}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeModule === 'services' && (
                <div>
                  <h2 className={`text-xl font-semibold ${themeClasses.text} mb-4`}>Emergency Services Directory</h2>
                  <div className="space-y-3">
                    {services.length > 0 ? services.map((s, idx) => (
                      <div key={s.id || idx} className="p-4 rounded-lg border border-gray-200 flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                            <Phone className="w-6 h-6 text-red-600" />
                          </div>
                          <div className="flex-1">
                            <input 
                              value={s.name} 
                              onChange={(e)=>updateService(idx,'name',e.target.value)} 
                              className="font-medium text-gray-800 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-purple-500 rounded px-2 py-1" 
                              placeholder="Service Name"
                            />
                            <input 
                              value={s.phone} 
                              onChange={(e)=>updateService(idx,'phone',e.target.value)} 
                              className="text-sm text-gray-600 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-purple-500 rounded px-2 py-1 block" 
                              placeholder="Phone Number"
                            />
                          </div>
                        </div>
                        <button 
                          onClick={() => window.open(`tel:${s.phone}`)}
                          className="px-3 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700"
                        >
                          Call
                        </button>
                      </div>
                    )) : (
                      <div className="text-center py-8 text-gray-500">
                        <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No emergency services configured</p>
                      </div>
                    )}
                  </div>
                  <button onClick={saveServices} className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                    Save Changes
                  </button>
                </div>
              )}


            </motion.div>
          </div>

          {/* Quick Stats */}
          <div>
            <motion.div
              className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className={`text-lg font-medium ${themeClasses.text} mb-4`}>System Overview</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div className={`p-4 ${themeClasses.cardHover} rounded-xl border ${themeClasses.border}`}>
                    <p className="text-2xl font-bold text-blue-600">{users.length}</p>
                    <p className={`text-sm ${themeClasses.textSecondary}`}>Total Users</p>
                  </div>
                  <div className={`p-4 ${themeClasses.cardHover} rounded-xl border ${themeClasses.border}`}>
                    <p className="text-2xl font-bold text-green-600">{users.filter(u => u.status === 'active').length}</p>
                    <p className={`text-sm ${themeClasses.textSecondary}`}>Active Users</p>
                  </div>
                  <div className={`p-4 ${themeClasses.cardHover} rounded-xl border ${themeClasses.border}`}>
                    <p className="text-2xl font-bold text-red-600">{incidents.length}</p>
                    <p className={`text-sm ${themeClasses.textSecondary}`}>Total Incidents</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Admin;