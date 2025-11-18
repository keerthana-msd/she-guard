import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Eye, UserCheck, UserX, Trash2, MapPin, Shield, Clock, Users } from 'lucide-react';
import UserDetailModal from '../../components/Admin/UserDetailModal';

const UserManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const users = [
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      phone: '+1234567890',
      status: 'Active',
      verified: true,
      joinDate: '2024-01-15',
      lastActive: '2024-03-15 14:30',
      sosCount: 3,
      location: 'New York, NY',
      age: 28,
      profession: 'Software Engineer',
      emergencyContact: '+1234567899',
      guardians: [
        { id: 1, name: 'John Johnson', relationship: 'Father', phone: '+1234567898', email: 'john.j@email.com', verified: true },
        { id: 2, name: 'Mary Johnson', relationship: 'Mother', phone: '+1234567897', email: 'mary.j@email.com', verified: true }
      ],
      sosHistory: [
        { id: 1, date: '2024-03-10 22:15', location: 'Central Park, NY', type: 'Emergency', resolved: true, responseTime: '4 min' },
        { id: 2, date: '2024-02-28 19:45', location: 'Times Square, NY', type: 'Safety Alert', resolved: true, responseTime: '2 min' },
        { id: 3, date: '2024-02-15 23:30', location: '5th Avenue, NY', type: 'Emergency', resolved: true, responseTime: '6 min' }
      ],
      locationHistory: [
        { date: '2024-03-15', area: 'Manhattan', safetyScore: 8.5 },
        { date: '2024-03-14', area: 'Brooklyn', safetyScore: 7.2 },
        { date: '2024-03-13', area: 'Queens', safetyScore: 9.1 }
      ],
      appUsage: {
        dailyActive: 25,
        weeklyActive: 7,
        monthlyActive: 30,
        totalSessions: 156
      }
    },
    {
      id: 2,
      name: 'Maria Garcia',
      email: 'maria.g@email.com',
      phone: '+1234567891',
      status: 'Pending',
      verified: false,
      joinDate: '2024-01-20',
      lastActive: '2024-03-14 16:20',
      sosCount: 1,
      location: 'Los Angeles, CA',
      age: 32,
      profession: 'Teacher',
      emergencyContact: '+1234567892',
      guardians: [
        { id: 3, name: 'Carlos Garcia', relationship: 'Husband', phone: '+1234567893', email: 'carlos.g@email.com', verified: false }
      ],
      sosHistory: [
        { id: 4, date: '2024-03-05 20:30', location: 'Hollywood Blvd, CA', type: 'Safety Alert', resolved: true, responseTime: '3 min' }
      ],
      locationHistory: [
        { date: '2024-03-14', area: 'Hollywood', safetyScore: 6.8 },
        { date: '2024-03-13', area: 'Beverly Hills', safetyScore: 9.5 }
      ],
      appUsage: {
        dailyActive: 12,
        weeklyActive: 5,
        monthlyActive: 18,
        totalSessions: 67
      }
    },
    {
      id: 3,
      name: 'Emma Wilson',
      email: 'emma.w@email.com',
      phone: '+1234567892',
      status: 'Active',
      verified: true,
      joinDate: '2024-01-10',
      lastActive: '2024-03-15 18:45',
      sosCount: 5,
      location: 'Chicago, IL',
      age: 24,
      profession: 'Student',
      emergencyContact: '+1234567894',
      guardians: [
        { id: 4, name: 'Robert Wilson', relationship: 'Father', phone: '+1234567895', email: 'robert.w@email.com', verified: true },
        { id: 5, name: 'Linda Wilson', relationship: 'Mother', phone: '+1234567896', email: 'linda.w@email.com', verified: true },
        { id: 6, name: 'Mike Wilson', relationship: 'Brother', phone: '+1234567897', email: 'mike.w@email.com', verified: true }
      ],
      sosHistory: [
        { id: 5, date: '2024-03-12 21:00', location: 'Michigan Ave, Chicago', type: 'Emergency', resolved: true, responseTime: '5 min' },
        { id: 6, date: '2024-03-08 19:15', location: 'Navy Pier, Chicago', type: 'Safety Alert', resolved: true, responseTime: '3 min' },
        { id: 7, date: '2024-02-25 22:45', location: 'Lincoln Park, Chicago', type: 'Emergency', resolved: true, responseTime: '7 min' },
        { id: 8, date: '2024-02-18 20:30', location: 'Millennium Park, Chicago', type: 'Safety Alert', resolved: true, responseTime: '2 min' },
        { id: 9, date: '2024-02-10 23:15', location: 'Wicker Park, Chicago', type: 'Emergency', resolved: true, responseTime: '4 min' }
      ],
      locationHistory: [
        { date: '2024-03-15', area: 'Downtown Chicago', safetyScore: 7.8 },
        { date: '2024-03-14', area: 'North Side', safetyScore: 8.9 },
        { date: '2024-03-13', area: 'South Loop', safetyScore: 6.5 }
      ],
      appUsage: {
        dailyActive: 45,
        weeklyActive: 7,
        monthlyActive: 30,
        totalSessions: 234
      }
    },
    {
      id: 4,
      name: 'Lisa Chen',
      email: 'lisa.c@email.com',
      phone: '+1234567893',
      status: 'Blocked',
      verified: true,
      joinDate: '2024-01-25',
      lastActive: '2024-03-10 12:15',
      sosCount: 0,
      location: 'San Francisco, CA',
      age: 29,
      profession: 'Designer',
      emergencyContact: '+1234567898',
      guardians: [
        { id: 7, name: 'David Chen', relationship: 'Brother', phone: '+1234567899', email: 'david.c@email.com', verified: true }
      ],
      sosHistory: [],
      locationHistory: [
        { date: '2024-03-10', area: 'Mission District', safetyScore: 7.2 },
        { date: '2024-03-09', area: 'SOMA', safetyScore: 8.1 }
      ],
      appUsage: {
        dailyActive: 8,
        weeklyActive: 3,
        monthlyActive: 15,
        totalSessions: 89
      }
    }
  ];

  const filteredUsers = users.filter(user => {
    const matchesSearch = (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.phone || '').includes(searchTerm);
    const matchesFilter = filterStatus === 'all' || (user.status || '').toLowerCase() === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const handleAction = (action, userId) => {
    console.log(`${action} user ${userId}`);
    // Handle user actions here
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Blocked': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">User Management</h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors">
            Export Users
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
            <Users className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-green-600">{users.filter(u => u.status === 'Active').length}</p>
            </div>
            <UserCheck className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total SOS</p>
              <p className="text-2xl font-bold text-red-600">{users.reduce((sum, u) => sum + u.sosCount, 0)}</p>
            </div>
            <Shield className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Verified Users</p>
              <p className="text-2xl font-bold text-purple-600">{users.filter(u => u.verified).length}</p>
            </div>
            <UserCheck className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search users by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-80 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SOS Count</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Guardians</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Active</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-pink-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-pink-800">
                            {user.name ? user.name.split(' ').map(n => n[0] || '').join('') : 'U'}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.name || 'Unknown User'}</div>
                        <div className="text-sm text-gray-500">{user.age || 'N/A'} years • {user.profession || 'N/A'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{user.email || 'No email'}</div>
                    <div className="text-sm text-gray-500">{user.phone || 'No phone'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col space-y-1">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status || 'Unknown')}`}>
                        {user.status || 'Unknown'}
                      </span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.verified ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {user.verified ? 'Verified' : 'Unverified'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                      {user.location || 'Unknown location'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Shield className="w-4 h-4 mr-1 text-red-500" />
                      <span className={`text-sm font-medium ${
                        (user.sosCount || 0) > 3 ? 'text-red-600' : (user.sosCount || 0) > 0 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {user.sosCount || 0}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 mr-1 text-gray-400" />
                      <span className="text-sm text-gray-900">{user.guardians ? user.guardians.length : 0}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="w-4 h-4 mr-1" />
                      {user.lastActive ? new Date(user.lastActive).toLocaleDateString() : 'Never'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewUser(user)}
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleAction('verify', user.id)}
                        className="p-2 text-green-600 hover:bg-green-100 rounded-lg transition-colors"
                        title="Verify User"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleAction('block', user.id)}
                        className="p-2 text-yellow-600 hover:bg-yellow-100 rounded-lg transition-colors"
                        title="Block User"
                      >
                        <UserX className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleAction('delete', user.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && selectedUser && (
        <UserDetailModal
          user={selectedUser}
          onClose={() => setShowModal(false)}
        />
      )}
    </motion.div>
  );
};

export default UserManagement;