import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, MapPin, Clock, User, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import DataTable from '../../components/Admin/DataTable';

const IncidentReports = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const incidents = [
    { 
      id: 1, 
      user: 'Sarah Johnson', 
      location: 'Downtown Park, 5th Avenue', 
      coordinates: '40.7128, -74.0060',
      time: '2024-01-15 14:30:00', 
      status: 'Active', 
      priority: 'High',
      type: 'SOS Alert',
      description: 'Emergency situation reported',
      responseTime: '2 mins'
    },
    { 
      id: 2, 
      user: 'Maria Garcia', 
      location: 'Metro Station, Line 2', 
      coordinates: '40.7589, -73.9851',
      time: '2024-01-15 12:15:00', 
      status: 'Resolved', 
      priority: 'Medium',
      type: 'Harassment',
      description: 'Inappropriate behavior reported',
      responseTime: '5 mins'
    },
    { 
      id: 3, 
      user: 'Emma Wilson', 
      location: 'University Campus, Building A', 
      coordinates: '40.7505, -73.9934',
      time: '2024-01-15 09:45:00', 
      status: 'Under Review', 
      priority: 'Low',
      type: 'Unsafe Area',
      description: 'Poor lighting reported',
      responseTime: '10 mins'
    }
  ];

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = incident.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         incident.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || incident.status.toLowerCase().replace(' ', '') === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleStatusUpdate = (incidentId, newStatus) => {
    console.log(`Update incident ${incidentId} to ${newStatus}`);
  };

  const columns = [
    { key: 'user', label: 'User' },
    { 
      key: 'location', 
      label: 'Location',
      render: (value, row) => (
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          <div>
            <div className="text-sm font-medium">{value}</div>
            <div className="text-xs text-gray-500">{row.coordinates}</div>
          </div>
        </div>
      )
    },
    { 
      key: 'time', 
      label: 'Time',
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-sm">{new Date(value).toLocaleString()}</span>
        </div>
      )
    },
    { 
      key: 'type', 
      label: 'Type',
      render: (value) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
          value === 'SOS Alert' ? 'bg-red-100 text-red-800' :
          value === 'Harassment' ? 'bg-orange-100 text-orange-800' :
          'bg-blue-100 text-blue-800'
        }`}>
          {value}
        </span>
      )
    },
    { 
      key: 'priority', 
      label: 'Priority',
      render: (value) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
          value === 'High' ? 'bg-red-100 text-red-800' :
          value === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
          'bg-green-100 text-green-800'
        }`}>
          {value}
        </span>
      )
    },
    { 
      key: 'status', 
      label: 'Status',
      render: (value) => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
          value === 'Active' ? 'bg-red-100 text-red-800' :
          value === 'Resolved' ? 'bg-green-100 text-green-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {value}
        </span>
      )
    },
    { key: 'responseTime', label: 'Response Time' },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="flex space-x-2">
          <button 
            onClick={() => handleStatusUpdate(row.id, 'Resolved')}
            className="p-1 text-green-600 hover:bg-green-100 rounded"
            title="Mark as Resolved"
          >
            <CheckCircle className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleStatusUpdate(row.id, 'Under Review')}
            className="p-1 text-yellow-600 hover:bg-yellow-100 rounded"
            title="Mark as Under Review"
          >
            <AlertTriangle className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleStatusUpdate(row.id, 'Dismissed')}
            className="p-1 text-red-600 hover:bg-red-100 rounded"
            title="Dismiss"
          >
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Incident Reports Dashboard</h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors">
            Export Reports
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Incidents</p>
              <p className="text-2xl font-bold text-red-600">23</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Under Review</p>
              <p className="text-2xl font-bold text-yellow-600">12</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Resolved Today</p>
              <p className="text-2xl font-bold text-green-600">45</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Response</p>
              <p className="text-2xl font-bold text-blue-600">4.2m</p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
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
                placeholder="Search incidents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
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
                <option value="underreview">Under Review</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>
        </div>
        
        <DataTable data={filteredIncidents} columns={columns} />
      </div>
    </motion.div>
  );
};

export default IncidentReports;