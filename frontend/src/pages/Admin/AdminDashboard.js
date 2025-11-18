import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, AlertTriangle, MapPin, Bell, Activity, FileVideo2, MessageSquare, Building2, KeyRound } from 'lucide-react';
import { pageVariants } from '../../utils/motion';

// Import admin components
import Header from '../../components/Admin/Header';
import Sidebar from '../../components/Admin/Sidebar';
import StatsCard from '../../components/Admin/StatsCard';
import DataTable from '../../components/Admin/DataTable';
import UserDetailModal from '../../components/Admin/UserDetailModal';

// Import admin pages
import Dashboard from './Dashboard';
import UserManagement from './UserManagement';
import AlertsManager from './AlertsManager';
import Analytics from './Analytics';
import EmergencyServices from './EmergencyServices';
import EvidenceRepository from './EvidenceRepository';
import FeedbackSupport from './FeedbackSupport';
import Heatmap from './Heatmap';
import IncidentReports from './IncidentReports';
import RoleAccess from './RoleAccess';

const AdminDashboard = () => {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const modules = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity, component: Dashboard },
    { id: 'users', label: 'User Management', icon: Users, component: UserManagement },
    { id: 'incidents', label: 'Incident Reports', icon: AlertTriangle, component: IncidentReports },
    { id: 'alerts', label: 'Alerts Manager', icon: Bell, component: AlertsManager },
    { id: 'analytics', label: 'Analytics', icon: Activity, component: Analytics },
    { id: 'heatmap', label: 'Heatmap', icon: MapPin, component: Heatmap },
    { id: 'evidence', label: 'Evidence Repository', icon: FileVideo2, component: EvidenceRepository },
    { id: 'feedback', label: 'Feedback & Support', icon: MessageSquare, component: FeedbackSupport },
    { id: 'services', label: 'Emergency Services', icon: Building2, component: EmergencyServices },
    { id: 'roles', label: 'Role Access', icon: KeyRound, component: RoleAccess },
  ];

  const stats = [
    {
      title: 'Total Users',
      value: '1,234',
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      change: '+12 this week'
    },
    {
      title: 'Active Alerts',
      value: '23',
      icon: AlertTriangle,
      color: 'from-red-500 to-red-600',
      change: '3 new today'
    },
    {
      title: 'Emergency Reports',
      value: '45',
      icon: Shield,
      color: 'from-green-500 to-green-600',
      change: '85% resolved'
    },
    {
      title: 'System Health',
      value: '99.9%',
      icon: Activity,
      color: 'from-purple-500 to-purple-600',
      change: 'All systems operational'
    }
  ];

  const ActiveComponent = modules.find(m => m.id === activeModule)?.component || Dashboard;

  return (
    <motion.div
      className="min-h-screen bg-gray-50"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="flex">
        {/* Sidebar */}
        <Sidebar 
          modules={modules}
          activeModule={activeModule}
          setActiveModule={setActiveModule}
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Main Content */}
        <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
          {/* Header */}
          <Header 
            activeModule={activeModule}
            modules={modules}
            setSidebarOpen={setSidebarOpen}
            sidebarOpen={sidebarOpen}
          />

          {/* Content Area */}
          <main className="p-6">
            {/* Stats Cards - Only show on dashboard */}
            {activeModule === 'dashboard' && (
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                {stats.map((stat, index) => (
                  <StatsCard key={stat.title} stat={stat} index={index} />
                ))}
              </motion.div>
            )}

            {/* Active Module Content */}
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200"
            >
              <ActiveComponent />
            </motion.div>
          </main>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;