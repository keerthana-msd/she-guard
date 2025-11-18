import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, MessageSquare, Star, Clock, CheckCircle, AlertCircle, User, Calendar } from 'lucide-react';

const FeedbackSupport = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');

  const feedbackItems = [
    {
      id: 1,
      user: 'Sarah Johnson',
      email: 'sarah.j@email.com',
      type: 'Bug Report',
      subject: 'SOS button not working properly',
      message: 'The SOS button sometimes takes multiple taps to activate. This is concerning during emergencies.',
      rating: 2,
      status: 'Open',
      priority: 'High',
      submittedAt: '2024-01-15 14:30:00',
      assignedTo: 'Tech Team'
    },
    {
      id: 2,
      user: 'Maria Garcia',
      email: 'maria.g@email.com',
      type: 'Feature Request',
      subject: 'Add voice message feature',
      message: 'It would be helpful to send voice messages to guardians instead of just text.',
      rating: 4,
      status: 'In Progress',
      priority: 'Medium',
      submittedAt: '2024-01-15 10:15:00',
      assignedTo: 'Product Team'
    },
    {
      id: 3,
      user: 'Emma Wilson',
      email: 'emma.w@email.com',
      type: 'General Feedback',
      subject: 'Great app, very helpful!',
      message: 'This app has made me feel much safer walking alone. Thank you for creating this.',
      rating: 5,
      status: 'Resolved',
      priority: 'Low',
      submittedAt: '2024-01-14 16:45:00',
      assignedTo: 'Support Team'
    },
    {
      id: 4,
      user: 'Lisa Chen',
      email: 'lisa.c@email.com',
      type: 'Complaint',
      subject: 'False alarm penalties',
      message: 'I accidentally triggered SOS and was charged a penalty. This seems unfair for genuine mistakes.',
      rating: 2,
      status: 'Under Review',
      priority: 'Medium',
      submittedAt: '2024-01-14 12:20:00',
      assignedTo: 'Policy Team'
    }
  ];

  const filteredFeedback = feedbackItems.filter(item => {
    const matchesSearch = item.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || item.status.toLowerCase().replace(' ', '') === filterStatus;
    const matchesType = filterType === 'all' || item.type.toLowerCase().replace(' ', '') === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open': return 'bg-red-100 text-red-800';
      case 'In Progress': return 'bg-yellow-100 text-yellow-800';
      case 'Under Review': return 'bg-blue-100 text-blue-800';
      case 'Resolved': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'Bug Report': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'Feature Request': return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case 'Complaint': return <AlertCircle className="w-4 h-4 text-orange-500" />;
      default: return <MessageSquare className="w-4 h-4 text-gray-500" />;
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const handleStatusUpdate = (id, newStatus) => {
    console.log(`Update feedback ${id} to ${newStatus}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Feedback & Support Handling</h1>
        <div className="flex space-x-2">
          <button className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors">
            Export Feedback
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Feedback</p>
              <p className="text-2xl font-bold text-blue-600">1,247</p>
            </div>
            <MessageSquare className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Open Issues</p>
              <p className="text-2xl font-bold text-red-600">89</p>
            </div>
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Resolved Today</p>
              <p className="text-2xl font-bold text-green-600">23</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Rating</p>
              <p className="text-2xl font-bold text-yellow-600">4.2</p>
            </div>
            <Star className="w-8 h-8 text-yellow-500" />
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
                placeholder="Search feedback..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="all">All Types</option>
                <option value="bugreport">Bug Report</option>
                <option value="featurerequest">Feature Request</option>
                <option value="complaint">Complaint</option>
                <option value="generalfeedback">General Feedback</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="all">All Status</option>
                <option value="open">Open</option>
                <option value="inprogress">In Progress</option>
                <option value="underreview">Under Review</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredFeedback.map((item) => (
            <div key={item.id} className="p-6 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    {getTypeIcon(item.type)}
                    <h3 className="text-lg font-medium text-gray-900">{item.subject}</h3>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(item.priority)}`}>
                      {item.priority}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-3">{item.message}</p>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-500">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span>{item.user} ({item.email})</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(item.submittedAt).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <span>Rating:</span>
                      <div className="flex space-x-1">
                        {renderStars(item.rating)}
                      </div>
                    </div>
                    <div>
                      <span>Assigned to: {item.assignedTo}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2 ml-4">
                  <button 
                    onClick={() => handleStatusUpdate(item.id, 'In Progress')}
                    className="px-3 py-1 text-sm bg-yellow-100 text-yellow-800 rounded hover:bg-yellow-200 transition-colors"
                  >
                    In Progress
                  </button>
                  <button 
                    onClick={() => handleStatusUpdate(item.id, 'Resolved')}
                    className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded hover:bg-green-200 transition-colors"
                  >
                    Resolve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default FeedbackSupport;