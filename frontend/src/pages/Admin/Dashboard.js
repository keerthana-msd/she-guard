import React from 'react';
import { motion } from 'framer-motion';
import { Users, AlertTriangle, Shield, TrendingUp, MapPin, Clock } from 'lucide-react';

const Dashboard = () => {
  const recentActivities = [
    { id: 1, type: 'sos', user: 'Sarah Johnson', time: '2 minutes ago', status: 'active' },
    { id: 2, type: 'login', user: 'Emily Davis', time: '5 minutes ago', status: 'success' },
    { id: 3, type: 'alert', user: 'System', time: '10 minutes ago', status: 'warning' },
    { id: 4, type: 'registration', user: 'Jessica Wilson', time: '15 minutes ago', status: 'success' },
  ];

  const quickStats = [
    { label: 'Active Users', value: '1,234', trend: '+5.2%' },
    { label: 'Emergency Alerts', value: '23', trend: '-12%' },
    { label: 'Response Time', value: '2.3m', trend: '-8%' },
    { label: 'System Uptime', value: '99.9%', trend: '+0.1%' },
  ];

  const weeklyData = [
    { name: 'Mon', incidents: 4, users: 120 },
    { name: 'Tue', incidents: 7, users: 98 },
    { name: 'Wed', incidents: 2, users: 156 },
    { name: 'Thu', incidents: 9, users: 87 },
    { name: 'Fri', incidents: 12, users: 201 },
    { name: 'Sat', incidents: 6, users: 134 },
    { name: 'Sun', incidents: 3, users: 167 }
  ];

  const recentIncidents = [
    { id: 1, user: 'Sarah Johnson', location: 'Downtown Park', time: '2 mins ago', status: 'Active' },
    { id: 2, user: 'Maria Garcia', location: 'Metro Station', time: '15 mins ago', status: 'Resolved' },
    { id: 3, user: 'Emma Wilson', location: 'University Campus', time: '1 hour ago', status: 'Under Review' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors">
            Export Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {quickStats.map((stat, index) => (
          <motion.div
            key={stat.label}
            className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              </div>
              <div className={`text-sm font-medium ${
                stat.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'
              }`}>
                {stat.trend}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Weekly Incidents</h3>
          <div className="h-64 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Weekly Incidents Chart</p>
              <p className="text-sm text-gray-400">Chart visualization will be displayed here</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">User Growth</h3>
          <div className="h-64 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg flex items-center justify-center">
            <div className="text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">User Growth Chart</p>
              <p className="text-sm text-gray-400">Chart visualization will be displayed here</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Recent Incidents</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {recentIncidents.map((incident) => (
                <tr key={incident.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{incident.user}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{incident.location}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{incident.time}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      incident.status === 'Active' ? 'bg-red-100 text-red-800' :
                      incident.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {incident.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;