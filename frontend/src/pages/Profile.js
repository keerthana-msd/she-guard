import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, Edit3, Camera, Phone, Mail, MapPin, Shield, Users, Save, X, Plus, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/Authcontext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../utils/api';
import offlineSOS from '../utils/offlineSOS';

const Profile = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuth?.() || { user: null };
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const [isEditing, setIsEditing] = useState(false);
  const [editingGuardian, setEditingGuardian] = useState(null);
  const [profileData, setProfileData] = useState({
    name: user?.name || user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    emergencyContact: user?.emergency_phone || '',
    bloodType: '',
    medicalInfo: '',
    avatar: user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || user?.username || 'User')}`
  });

  const [guardians, setGuardians] = useState([]);
  const [showAddGuardian, setShowAddGuardian] = useState(false);
  const [newGuardian, setNewGuardian] = useState({ name: '', phone: '', email: '', relationship: '' });
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    const loadProfileAndGuardians = async () => {
      try {
        const { data: u } = await api.get('/user/profile');
        const userData = {
          name: u?.username || '',
          email: u?.email || '',
          phone: u?.phone || '',
          address: u?.address || '',
          emergencyContact: u?.emergency_phone || ''
        };
        setProfileData((prev) => ({ ...prev, ...userData }));
        
        // Save user info for offline use
        offlineSOS.saveUserForOffline({
          name: u?.username || 'User',
          email: u?.email,
          phone: u?.phone,
          id: u?.id
        });
      } catch {}
      try {
        const { data: contacts } = await api.get('/user/contacts');
        const normalized = (contacts || []).map((c, idx) => ({
          id: c.id,
          name: c.name,
          relationship: '',
          phone: c.phone,
          email: c.email || '',
          priority: idx + 1,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(c.name)}`
        }));
        setGuardians(normalized);
        
        // Save contacts for offline use
        offlineSOS.saveContactsForOffline(contacts || []);
      } catch {}
    };
    loadProfileAndGuardians();
  }, []);

  const handleSaveProfile = async () => {
    try {
      const { data: updated } = await api.put('/user/profile', { username: profileData.name, email: profileData.email, phone: profileData.phone, address: profileData.address });
      setIsEditing(false);
      // Update local user cache if available
      try {
        const cached = JSON.parse(localStorage.getItem('user') || '{}');
        const newUser = { ...cached, name: updated.username, email: updated.email, phone: updated.phone, address: updated.address };
        localStorage.setItem('user', JSON.stringify(newUser));
      } catch {}
    } catch (e) {
      // Optionally show error feedback
    }
  };

  const handleEditGuardian = (guardian) => {
    setEditingGuardian(guardian);
  };

  const handleSaveGuardian = (updatedGuardian) => {
    setGuardians(guardians.map(g => g.id === updatedGuardian.id ? updatedGuardian : g));
    setEditingGuardian(null);
  };

  const handleDeleteGuardian = async (guardianId) => {
    try {
      await api.delete(`/user/contacts/${guardianId}`);
      const updatedGuardians = guardians.filter(g => g.id !== guardianId);
      setGuardians(updatedGuardians);
      
      // Update offline storage
      const contacts = updatedGuardians.map(g => ({ id: g.id, name: g.name, phone: g.phone, email: g.email }));
      offlineSOS.saveContactsForOffline(contacts);
    } catch (e) {
      console.error('Failed to delete guardian:', e);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validate file
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file.');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      setUploadError('Image size must be less than 5MB.');
      return;
    }
    
    setUploadingAvatar(true);
    setUploadError('');
    
    try {
      // Create preview immediately
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileData((prev) => ({ ...prev, avatar: e.target.result }));
      };
      reader.readAsDataURL(file);
      
      // Upload to server
      const formData = new FormData();
      formData.append('avatar', file);
      
      const { data } = await api.post('/user/profile/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Update with server URL if available
      if (data.avatar) {
        setProfileData((prev) => ({ ...prev, avatar: data.avatar }));
        
        // Update local user cache
        try {
          const cached = JSON.parse(localStorage.getItem('user') || '{}');
          const newUser = { ...cached, avatar: data.avatar };
          localStorage.setItem('user', JSON.stringify(newUser));
          setUser?.(newUser);
        } catch {}
      }
      
    } catch (error) {
      console.error('Avatar upload failed:', error);
      setUploadError(error.response?.data?.error || 'Failed to upload image. Please try again.');
      
      // Reset avatar on error
      setProfileData((prev) => ({ 
        ...prev, 
        avatar: user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user?.name || user?.username || 'User')}` 
      }));
    } finally {
      setUploadingAvatar(false);
      // Clear file input
      e.target.value = '';
    }
  };

  const handleAddGuardian = async () => {
    if (!newGuardian.name || !newGuardian.phone) return;
    
    try {
      const { data: contact } = await api.post('/user/contacts', {
        name: newGuardian.name,
        phone: newGuardian.phone,
        email: newGuardian.email
      });
      
      const guardian = {
        id: contact.id,
        name: contact.name,
        relationship: newGuardian.relationship,
        phone: contact.phone,
        email: contact.email || '',
        priority: guardians.length + 1,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(contact.name)}`
      };
      
      const updatedGuardians = [...guardians, guardian];
      setGuardians(updatedGuardians);
      
      // Update offline storage
      const contacts = updatedGuardians.map(g => ({ id: g.id, name: g.name, phone: g.phone, email: g.email }));
      offlineSOS.saveContactsForOffline(contacts);
      
      setNewGuardian({ name: '', phone: '', email: '', relationship: '' });
      setShowAddGuardian(false);
    } catch (e) {
      console.error('Failed to add guardian:', e);
    }
  };

  return (
    <div className={`min-h-screen ${themeClasses.background} py-8`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Arrow */}
        <motion.button
          onClick={() => navigate(-1)}
          className="mb-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${themeClasses.card} backdrop-blur-md rounded-2xl shadow-xl border p-8 mb-8`}
        >
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
            >
              {isEditing ? <X className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
              <span>{isEditing ? 'Cancel' : 'Edit Profile'}</span>
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Profile Picture */}
            <div className="flex flex-col items-center">
              <div className="relative">
                <img
                  src={profileData.avatar}
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                />
                {isEditing && (
                  <label className={`absolute bottom-0 right-0 p-2 bg-purple-600 text-white rounded-full hover:bg-purple-700 transition-colors cursor-pointer ${
                    uploadingAvatar ? 'opacity-50 cursor-not-allowed' : ''
                  }`}>
                    {uploadingAvatar ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <Camera className="w-4 h-4" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingAvatar}
                      onChange={handleAvatarUpload}
                    />
                  </label>
                )}
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mt-4">{profileData.name}</h2>
              <p className="text-gray-600">{user?.role === 'admin' ? 'Administrator' : 'User'}</p>
              {uploadError && (
                <p className="text-red-600 text-sm mt-2">{uploadError}</p>
              )}
              {uploadingAvatar && (
                <p className="text-blue-600 text-sm mt-2">Uploading image...</p>
              )}
            </div>

            {/* Profile Information */}
            <div className="md:col-span-2 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{profileData.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{profileData.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  ) : (
                    <p className="text-gray-800 font-medium">{profileData.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Blood Type</label>
                  {isEditing ? (
                    <select
                      value={profileData.bloodType}
                      onChange={(e) => setProfileData({...profileData, bloodType: e.target.value})}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  ) : (
                    <p className="text-gray-800 font-medium">{profileData.bloodType}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                {isEditing ? (
                  <textarea
                    value={profileData.address}
                    onChange={(e) => setProfileData({...profileData, address: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={2}
                  />
                ) : (
                  <p className="text-gray-800 font-medium">{profileData.address}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Medical Information</label>
                {isEditing ? (
                  <textarea
                    value={profileData.medicalInfo}
                    onChange={(e) => setProfileData({...profileData, medicalInfo: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={3}
                  />
                ) : (
                  <p className="text-gray-800 font-medium">{profileData.medicalInfo}</p>
                )}
              </div>

              {isEditing && (
                <button
                  onClick={handleSaveProfile}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-300"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Guardian Management */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`${themeClasses.card} backdrop-blur-md rounded-2xl shadow-xl border p-8`}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Users className="w-6 h-6 mr-2 text-purple-600" />
              Emergency Guardians
            </h2>
            <button 
              onClick={() => setShowAddGuardian(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300"
            >
              <Plus className="w-4 h-4" />
              <span>Add Guardian</span>
            </button>
          </div>

          {/* Add Guardian Form */}
          {showAddGuardian && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-6 p-6 bg-purple-50 rounded-xl border border-purple-200"
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Guardian</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={newGuardian.name}
                  onChange={(e) => setNewGuardian({...newGuardian, name: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <input
                  type="tel"
                  placeholder="Phone Number *"
                  value={newGuardian.phone}
                  onChange={(e) => setNewGuardian({...newGuardian, phone: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={newGuardian.email}
                  onChange={(e) => setNewGuardian({...newGuardian, email: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Relationship (e.g., Mother, Friend)"
                  value={newGuardian.relationship}
                  onChange={(e) => setNewGuardian({...newGuardian, relationship: e.target.value})}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              <div className="flex space-x-3 mt-4">
                <button
                  onClick={handleAddGuardian}
                  disabled={!newGuardian.name || !newGuardian.phone}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  Add Guardian
                </button>
                <button
                  onClick={() => {
                    setShowAddGuardian(false);
                    setNewGuardian({ name: '', phone: '', email: '', relationship: '' });
                  }}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          )}

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {guardians.length === 0 ? (
              <div className="col-span-full text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No emergency guardians added yet.</p>
                <p className="text-sm">Add guardians to enable SOS alerts.</p>
              </div>
            ) : (
              guardians.map((guardian) => (
              <motion.div
                key={guardian.id}
                whileHover={{ scale: 1.02 }}
                className="bg-gradient-to-br from-white to-purple-50 rounded-xl p-6 border border-purple-100 shadow-lg"
              >
                <div className="flex items-center justify-between mb-4">
                  <img
                    src={guardian.avatar}
                    alt={guardian.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditGuardian(guardian)}
                      className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteGuardian(guardian.id)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <h3 className="font-semibold text-gray-800 mb-1">{guardian.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{guardian.relationship}</p>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center text-gray-600">
                    <Phone className="w-4 h-4 mr-2" />
                    {guardian.phone}
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    {guardian.email}
                  </div>
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                    Priority {guardian.priority}
                  </span>
                  <Shield className="w-4 h-4 text-green-500" />
                </div>
              </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;