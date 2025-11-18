import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, User, Phone, Mail, MapPin, Shield, Clock, Users, Activity, AlertTriangle, CheckCircle, Calendar, Navigation } from 'lucide-react';

const UserDetailModal = ({ user, onClose }) => {
  const [activeTab, setActiveTab] = useState('profile');

  if (!user) return null;

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'guardians', label: 'Guardians', icon: Users },
    { id: 'sos', label: 'SOS History', icon: Shield },
    { id: 'location', label: 'Location History', icon: MapPin },
    { id: 'activity', label: 'App Usage', icon: Activity }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="h-20 w-20 rounded-full bg-pink-100 flex items-center justify-center">
                <span className="text-2xl font-bold text-pink-800">
                  {user.name ? user.name.split(' ').map(n => n[0] || '').join('') : 'U'}
                </span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{user.name || 'Unknown User'}</h3>
                <p className="text-gray-600">{user.profession || 'N/A'} • {user.age || 'N/A'} years old</p>
                <div className="flex items-center mt-2">
                  <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                    user.status === 'Active' ? 'bg-green-100 text-green-800' :
                    user.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {user.status}
                  </span>
                  <span className={`ml-2 px-3 py-1 text-sm font-semibold rounded-full ${
                    user.verified ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {user.verified ? 'Verified' : 'Unverified'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900">Contact Information</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900">{user.email}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900">{user.phone}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                    <span className="text-gray-900">{user.emergencyContact}</span>
                    <span className="text-sm text-gray-500">(Emergency)</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900">{user.location}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900">Account Information</h4>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900">Joined: {new Date(user.joinDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900">Last Active: {new Date(user.lastActive).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-red-400" />
                    <span className="text-gray-900">SOS Triggered: {user.sosCount} times</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-blue-400" />
                    <span className="text-gray-900">Guardians: {user.guardians.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'guardians':
        return (
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900">Guardian Information</h4>
            {user.guardians.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No guardians registered</p>
            ) : (
              <div className="space-y-4">
                {user.guardians.map((guardian) => (
                  <div key={guardian.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-800">
                            {guardian.name ? guardian.name.split(' ').map(n => n[0] || '').join('') : 'G'}
                          </span>
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-900">{guardian.name}</h5>
                          <p className="text-sm text-gray-600">{guardian.relationship}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          guardian.verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {guardian.verified ? 'Verified' : 'Pending'}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{guardian.phone}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{guardian.email}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'sos':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-semibold text-gray-900">SOS History</h4>
              <div className="text-sm text-gray-600">
                Total: {user.sosHistory.length} incidents
              </div>
            </div>
            {user.sosHistory.length === 0 ? (
              <div className="text-center py-8">
                <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No SOS incidents recorded</p>
              </div>
            ) : (
              <div className="space-y-3">
                {user.sosHistory.map((incident) => (
                  <div key={incident.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${
                          incident.type === 'Emergency' ? 'bg-red-500' : 'bg-yellow-500'
                        }`}></div>
                        <span className="font-medium text-gray-900">{incident.type}</span>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          incident.resolved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {incident.resolved ? 'Resolved' : 'Pending'}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">{incident.responseTime}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{new Date(incident.date).toLocaleString()}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{incident.location}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'location':
        return (
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900">Location History</h4>
            <div className="space-y-3">
              {user.locationHistory.map((location, index) => (
                <div key={index} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Navigation className="w-5 h-5 text-blue-500" />
                      <div>
                        <h5 className="font-medium text-gray-900">{location.area}</h5>
                        <p className="text-sm text-gray-600">{new Date(location.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-600">Safety Score:</span>
                        <span className={`px-2 py-1 text-sm font-semibold rounded ${
                          location.safetyScore >= 8 ? 'bg-green-100 text-green-800' :
                          location.safetyScore >= 6 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {location.safetyScore}/10
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'activity':
        return (
          <div className="space-y-6">
            <h4 className="text-lg font-semibold text-gray-900">App Usage Statistics</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600">Daily Active</p>
                    <p className="text-2xl font-bold text-blue-900">{user.appUsage.dailyActive}</p>
                  </div>
                  <Activity className="w-8 h-8 text-blue-600" />
                </div>
                <p className="text-xs text-blue-600 mt-1">days this month</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600">Weekly Active</p>
                    <p className="text-2xl font-bold text-green-900">{user.appUsage.weeklyActive}</p>
                  </div>
                  <Calendar className="w-8 h-8 text-green-600" />
                </div>
                <p className="text-xs text-green-600 mt-1">days this week</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-600">Monthly Active</p>
                    <p className="text-2xl font-bold text-purple-900">{user.appUsage.monthlyActive}</p>
                  </div>
                  <Clock className="w-8 h-8 text-purple-600" />
                </div>
                <p className="text-xs text-purple-600 mt-1">days total</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-600">Total Sessions</p>
                    <p className="text-2xl font-bold text-orange-900">{user.appUsage.totalSessions}</p>
                  </div>
                  <Activity className="w-8 h-8 text-orange-600" />
                </div>
                <p className="text-xs text-orange-600 mt-1">all time</p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-b-2 border-pink-500 text-pink-600 bg-pink-50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {renderTabContent()}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default UserDetailModal;