import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Plus, Users, Phone, Mail, MapPin, Shield, Edit, Trash2, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { pageVariants } from '../utils/motion';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../utils/api';

const Guardian = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [guardians, setGuardians] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGuardian, setNewGuardian] = useState({
    name: '',
    phone: '',
    email: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const response = await api.get('/user/contacts');
        const contacts = response.data || [];
        const normalized = contacts.map((c) => ({
          id: c.id,
          name: c.name,
          phone: c.phone,
          email: c.email || '',
          emergency_services: c.emergency_services || {police:true,fire:true,ambulance:true,women:true,child:true,tourist:true},
          status: 'active',
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(c.name)}`,
        }));
        setGuardians(normalized);
      } catch (e) {
        setError(e.message || 'Failed to load guardians');
      }
    };
    load();
  }, []);

  const handleAddGuardian = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await api.post('/user/contacts', { name: newGuardian.name, phone: newGuardian.phone, email: newGuardian.email });
      const resp = await api.get('/user/contacts');
      const contacts = resp.data || [];
      const normalized = contacts.map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email || '',
        emergency_services: c.emergency_services || {police:true,fire:true,ambulance:true,women:true,child:true,tourist:true},
        status: 'active',
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(c.name)}`,
      }));
      setGuardians(normalized);
      setNewGuardian({ name: '', phone: '', email: '' });
      setShowAddForm(false);
    } catch (e) {
      setError(e.message || 'Failed to add guardian');
    }
  };

  const handleDeleteGuardian = async (id) => {
    try {
      setError('');
      await api.delete(`/user/contacts/${id}`);
      setGuardians(guardians.filter(g => g.id !== id));
    } catch (e) {
      setError(e.message || 'Failed to delete guardian');
    }
  };

  const handleStartEdit = (g) => {
    setEditingId(g.id);
    setNewGuardian({ name: g.name, phone: g.phone, email: g.email });
    setShowAddForm(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      await api.put(`/user/contacts/${editingId}`, { name: newGuardian.name, phone: newGuardian.phone, email: newGuardian.email });
      const updated = guardians.map(g => g.id === editingId ? { ...g, name: newGuardian.name, phone: newGuardian.phone, email: newGuardian.email } : g);
      setGuardians(updated);
      setEditingId(null);
      setShowAddForm(false);
      setNewGuardian({ name: '', phone: '', email: '' });
    } catch (e) {
      setError(e.message || 'Failed to update guardian');
    }
  };

  const toggleEmergencyService = async (guardianId, serviceKey) => {
    try {
      const guardian = guardians.find(g => g.id === guardianId);
      const updatedServices = {
        ...guardian.emergency_services,
        [serviceKey]: !guardian.emergency_services[serviceKey]
      };
      
      // Update all guardians with the same emergency services settings
      for (const g of guardians) {
        await api.put(`/user/contacts/${g.id}`, {
          emergency_services: updatedServices
        });
      }
      
      setGuardians(guardians.map(g => ({ ...g, emergency_services: updatedServices })));
    } catch (e) {
      setError(e.message || 'Failed to update emergency services');
    }
  };

  return (
    <motion.div
      className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 p-4 sm:p-6 lg:p-8"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      <div className="max-w-6xl mx-auto">
        {/* Back Arrow */}
        <motion.button
          onClick={() => navigate(-1)}
          className="mb-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2 flex items-center">
                <Users className="w-8 h-8 mr-3 text-purple-600" />
                {t('nav.guardians')}
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                {t('settings.subtitle')}
              </p>
            </div>
            <motion.button
              onClick={() => { setEditingId(null); setShowAddForm(true); setNewGuardian({ name: '', phone: '', email: '' }); }}
              className="btn-primary flex items-center"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-5 h-5 mr-2" />
              {t('nav.guardians')}
            </motion.button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <div className="card p-6">
            <div className="flex items-center">
              <div className="bg-green-100 p-3 rounded-full">
                <Shield className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-800">{guardians.length}</p>
                <p className="text-gray-600">Active Guardians</p>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 p-3 rounded-full">
                <Phone className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-800">24/7</p>
                <p className="text-gray-600">Emergency Ready</p>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <div className="flex items-center">
              <div className="bg-purple-100 p-3 rounded-full">
                <MapPin className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-800">GPS</p>
                <p className="text-gray-600">Location Sharing</p>
              </div>
            </div>
          </div>
        </motion.div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700">{error}</div>
        )}

        {/* Emergency Services Section */}
        <motion.div
          className="card p-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.6 }}
        >
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Shield className="w-6 h-6 mr-2 text-red-600" />
            Emergency Services
          </h2>
          <p className="text-gray-600 text-sm mb-4">Enable/disable emergency services for SOS alerts</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'police', name: 'Police', phone: '100' },
              { key: 'fire', name: 'Fire Brigade', phone: '101' },
              { key: 'ambulance', name: 'Ambulance', phone: '108' },
              { key: 'women', name: 'Women Helpline', phone: '1091' },
              { key: 'child', name: 'Child Helpline', phone: '1098' },
              { key: 'tourist', name: 'Tourist Helpline', phone: '1363' }
            ].map(service => {
              const isEnabled = guardians.length > 0 ? guardians[0].emergency_services?.[service.key] : true;
              return (
                <div key={service.key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <span className="font-medium text-gray-800">{service.name}</span>
                    <span className="text-gray-500 ml-2">({service.phone})</span>
                  </div>
                  <button
                    onClick={() => guardians.length > 0 && toggleEmergencyService(guardians[0].id, service.key)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                      isEnabled ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        isEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Guardians Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {guardians.map((guardian, index) => (
            <motion.div
              key={guardian.id}
              className="card p-6 hover:shadow-2xl transition-shadow duration-300"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + index * 0.1, duration: 0.6 }}
              whileHover={{ y: -5 }}
            >
              <div className="flex items-center mb-4">
                <img
                  src={guardian.avatar}
                  alt={guardian.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="ml-4 flex-1">
                  <h3 className="text-lg font-semibold text-gray-800">{guardian.name}</h3>
                  <span className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full mt-1">
                    {guardian.status}
                  </span>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center text-gray-600">
                  <Phone className="w-4 h-4 mr-2" />
                  <span className="text-sm">{guardian.phone}</span>
                </div>
                {guardian.email && (
                  <div className="flex items-center text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <span className="text-sm">{guardian.email}</span>
                  </div>
                )}
                

              </div>
              
              <div className="flex justify-between mt-6 pt-4 border-t border-gray-100">
                <button onClick={() => handleStartEdit(guardian)} className="flex items-center text-blue-600 hover:text-blue-700 text-sm">
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </button>
                <button 
                  onClick={() => handleDeleteGuardian(guardian.id)}
                  className="flex items-center text-red-600 hover:text-red-700 text-sm"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Remove
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Add/Edit Guardian Modal */}
        {showAddForm && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-2xl p-8 w-full max-w-md"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6">{editingId ? 'Edit Guardian' : 'Add New Guardian'}</h2>
              
              <form onSubmit={editingId ? handleSaveEdit : handleAddGuardian} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={newGuardian.name}
                    onChange={(e) => setNewGuardian({...newGuardian, name: e.target.value})}
                    className="input-field"
                    placeholder="Enter guardian's name"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={newGuardian.phone}
                    onChange={(e) => setNewGuardian({...newGuardian, phone: e.target.value})}
                    className="input-field"
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={newGuardian.email}
                    onChange={(e) => setNewGuardian({...newGuardian, email: e.target.value})}
                    className="input-field"
                    placeholder="guardian@example.com (optional)"
                  />
                </div>
                
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 btn-primary"
                  >
                    {editingId ? 'Save Changes' : 'Add Guardian'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default Guardian;