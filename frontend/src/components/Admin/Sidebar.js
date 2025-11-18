import React from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Users, AlertTriangle, MapPin, UserCheck, Bell, FileText, MessageSquare, BarChart3, Phone, Shield, ChevronRight } from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/users', icon: Users, label: 'User Management' },
    { path: '/incidents', icon: AlertTriangle, label: 'Incident Reports' },
    { path: '/heatmap', icon: MapPin, label: 'Unsafe Areas Heatmap' },
    { path: '/alerts', icon: Bell, label: 'Alerts & Notifications' },
    { path: '/evidence', icon: FileText, label: 'Evidence Repository' },
    { path: '/feedback', icon: MessageSquare, label: 'Feedback & Support' },
    { path: '/analytics', icon: BarChart3, label: 'Analytics & Reports' },
    { path: '/emergency', icon: Phone, label: 'Emergency Services' }
  ];

  return (
    <motion.div
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="w-64 bg-gray-800 shadow-lg"
    >
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">She-Guard</h1>
            <p className="text-sm text-gray-400">Admin Dashboard</p>
          </div>
        </div>
      </div>

      <nav className="mt-8">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors duration-200 group ${
                  isActive ? 'bg-pink-600 text-white border-r-4 border-pink-400' : ''
                }`
              }
            >
              <Icon className="w-5 h-5 mr-3" />
              <span className="font-medium">{item.label}</span>
              <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </NavLink>
          );
        })}
      </nav>
    </motion.div>
  );
};

export default Sidebar;