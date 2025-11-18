import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, MapPin, Clock, Plus, Edit2, Trash2, Search, Filter, AlertTriangle, Users, Building } from 'lucide-react';
import DataTable from '../../components/Admin/DataTable';

const EmergencyServices = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [services, setServices] = useState([
    {
      id: 1,
      name: 'City Police Station',
      category: 'Police',
      phone: '100',
      alternatePhone: '+1-234-567-8900',
      address: '123 Main Street, Downtown',
      coordinates: '40.7128, -74.0060',
      responseTime: '3-5 min',
      availability: '24/7',
      status: 'Active',
      lastUpdated: '2024-01-15'
    },
    {
      id: 2,
      name: 'General Hospital Emergency',
      category: 'Medical',
      phone: '108',
      alternatePhone: '+1-234-567-8901',
      address: '456 Health Ave, Medical District',
      coordinates: '40.7589, -73.9851',
      responseTime: '5-8 min',
      availability: '24/7',
      status: 'Active',
      lastUpdated: '2024-01-14'
    },
    {
      id: 3,
      name: 'Fire Department Station 1',
      category: 'Fire',
      phone: '101',
      alternatePhone: '+1-234-567-8902',
      address: '789 Fire Lane, Central',
      coordinates: '40.7505, -73.9934',
      responseTime: '4-6 min',
      availability: '24/7',
      status: 'Active',
      lastUpdated: '2024-01-13'
    },
    {
      id: 4,
      name: 'Women Safety NGO',
      category: 'NGO',
      phone: '1091',
      alternatePhone: '+1-234-567-8903',
      address: '321 Support Street, Community Center',
      coordinates: '40.7282, -74.0776',
      responseTime: '10-15 min',
      availability: '9 AM - 9 PM',
      status: 'Active',
      lastUpdated: '2024-01-12'
    },
    {
      id: 5,
      name: 'Crisis Helpline Center',
      category: 'Helpline',
      phone: '1800-123-4567',
      alternatePhone: '+1-234-567-8904',
      address: '654 Care Boulevard, Support District',
      coordinates: '40.7411, -74.0018',
      responseTime: 'Immediate',
      availability: '24/7',
      status: 'Active',
      lastUpdated: '2024-01-11'
    }
  ]);

  const categories = ['all', 'Police', 'Medical', 'Fire', 'NGO', 'Helpline'];

  const filteredServices = selectedCategory === 'all' 
    ? services 
    : services.filter(service => service.category === selectedCategory);

  const columns = [
    {
      header: 'Service Name',
      accessor: 'name',
      render: (value, row) => (
        <div>
          <div className="font-semibold text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{row.category}</div>
        </div>
      )
    },
    {
      header: 'Contact',
      accessor: 'phone',
      render: (value, row) => (
        <div>
          <div className="font-semibold text-blue-600">{value}</div>
          <div className="text-sm text-gray-500">{row.alternatePhone}</div>
        </div>
      )
    },
    {
      header: 'Location',
      accessor: 'address',
      render: (value, row) => (
        <div className="max-w-xs">
          <div className="text-sm text-gray-900 truncate">{value}</div>
          <div className="text-xs text-gray-500">{row.coordinates}</div>
        </div>
      )
    },
    {
      header: 'Response Time',
      accessor: 'responseTime',
      render: (value) => (
        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
          {value}
        </span>
      )
    },
    {
      header: 'Availability',
      accessor: 'availability',
      render: (value) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === '24/7' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
        }`}>
          {value}
        </span>
      )
    },
    {
      header: 'Status',
      accessor: 'status',
      render: (value) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {value}
        </span>
      )
    }
  ];

  const handleAddService = (serviceData) => {
    const newService = {
      id: services.length + 1,
      ...serviceData,
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    setServices([...services, newService]);
    setShowAddModal(false);
  };

  const handleEditService = (serviceData) => {
    setServices(services.map(service => 
      service.id === editingService.id 
        ? { ...service, ...serviceData, lastUpdated: new Date().toISOString().split('T')[0] }
        : service
    ));
    setEditingService(null);
  };

  const handleDeleteService = (serviceId) => {
    setServices(services.filter(service => service.id !== serviceId));
  };

  const actions = (row) => (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => setEditingService(row)}
        className="p-1 text-blue-600 hover:bg-blue-100 rounded"
      >
        <Edit2 size={16} />
      </button>
      <button
        onClick={() => handleDeleteService(row.id)}
        className="p-1 text-red-600 hover:bg-red-100 rounded"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  const ServiceForm = ({ service, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState(service || {
      name: '',
      category: 'Police',
      phone: '',
      alternatePhone: '',
      address: '',
      coordinates: '',
      responseTime: '',
      availability: '24/7',
      status: 'Active'
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      onSubmit(formData);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {service ? 'Edit Emergency Service' : 'Add New Emergency Service'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Police">Police</option>
                  <option value="Medical">Medical</option>
                  <option value="Fire">Fire</option>
                  <option value="NGO">NGO</option>
                  <option value="Helpline">Helpline</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Primary Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alternate Phone</label>
                <input
                  type="text"
                  value={formData.alternatePhone}
                  onChange={(e) => setFormData({...formData, alternatePhone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Coordinates</label>
                <input
                  type="text"
                  value={formData.coordinates}
                  onChange={(e) => setFormData({...formData, coordinates: e.target.value})}
                  placeholder="lat, lng"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Response Time</label>
                <input
                  type="text"
                  value={formData.responseTime}
                  onChange={(e) => setFormData({...formData, responseTime: e.target.value})}
                  placeholder="e.g., 3-5 min"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Availability</label>
                <select
                  value={formData.availability}
                  onChange={(e) => setFormData({...formData, availability: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="24/7">24/7</option>
                  <option value="9 AM - 9 PM">9 AM - 9 PM</option>
                  <option value="9 AM - 6 PM">9 AM - 6 PM</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                {service ? 'Update' : 'Add'} Service
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Emergency Services</h1>
          <p className="text-gray-600 mt-2">Manage emergency contacts and service directories</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={16} className="mr-2" />
          Add Service
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Services</p>
              <p className="text-3xl font-bold text-gray-900">{services.length}</p>
            </div>
            <Building className="text-blue-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Services</p>
              <p className="text-3xl font-bold text-green-600">{services.filter(s => s.status === 'Active').length}</p>
            </div>
            <AlertTriangle className="text-green-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">24/7 Available</p>
              <p className="text-3xl font-bold text-purple-600">{services.filter(s => s.availability === '24/7').length}</p>
            </div>
            <Clock className="text-purple-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Categories</p>
              <p className="text-3xl font-bold text-orange-600">{categories.length - 1}</p>
            </div>
            <Users className="text-orange-600" size={24} />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2">
            <Filter size={16} className="text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter by category:</span>
          </div>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category === 'all' ? 'All' : category}
            </button>
          ))}
        </div>
      </div>

      {/* Services Table */}
      <DataTable
        columns={columns}
        data={filteredServices}
        actions={actions}
        searchable={true}
        filterable={false}
        exportable={true}
      />

      {/* Modals */}
      {showAddModal && (
        <ServiceForm
          onSubmit={handleAddService}
          onCancel={() => setShowAddModal(false)}
        />
      )}

      {editingService && (
        <ServiceForm
          service={editingService}
          onSubmit={handleEditService}
          onCancel={() => setEditingService(null)}
        />
      )}
    </motion.div>
  );
};

export default EmergencyServices;