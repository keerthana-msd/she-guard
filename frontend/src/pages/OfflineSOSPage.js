import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Plus, X, Phone, Mail, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import offlineSOS from '../utils/offlineSOS';

const OfflineSOSPage = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const [template] = useState('🚨 EMERGENCY! I need help. My location: [GPS_COORDINATES]. Please contact me immediately or call emergency services.');
  const [contacts, setContacts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', phone: '', email: '' });

  useEffect(() => {
    // Load contacts from offline storage
    const offlineContacts = offlineSOS.getOfflineContacts();
    setContacts(offlineContacts.map((c, idx) => ({
      ...c,
      priority: idx + 1
    })));
  }, []);

  const handleAddContact = () => {
    if (!newContact.name || !newContact.phone) return;
    
    const contact = {
      id: Date.now(),
      name: newContact.name,
      phone: newContact.phone,
      email: newContact.email,
      priority: contacts.length + 1
    };
    
    const updatedContacts = [...contacts, contact];
    setContacts(updatedContacts);
    
    // Save to offline storage
    offlineSOS.saveContactsForOffline(updatedContacts);
    
    setNewContact({ name: '', phone: '', email: '' });
    setShowAddForm(false);
  };

  const handleDeleteContact = (contactId) => {
    const updatedContacts = contacts.filter(c => c.id !== contactId);
    setContacts(updatedContacts);
    offlineSOS.saveContactsForOffline(updatedContacts);
  };

  const triggerOfflineSOS = async () => {
    if (contacts.length === 0) {
      alert('Please add emergency contacts first!');
      return;
    }
    
    try {
      // Get current location
      const location = await new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
          resolve(null);
          return;
        }
        
        navigator.geolocation.getCurrentPosition(
          (position) => resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          }),
          () => resolve(null),
          { timeout: 5000 }
        );
      });
      
      const userInfo = offlineSOS.getOfflineUserInfo();
      
      await offlineSOS.triggerOfflineSOS({
        location,
        contacts,
        userInfo
      });
      
      alert('SOS triggered! SMS/Email apps will open for each contact.');
    } catch (error) {
      console.error('SOS failed:', error);
      alert('SOS failed. Please try again.');
    }
  };

  return (
    <div className={`min-h-screen ${themeClasses.background} p-6`}>
      <div className="max-w-5xl mx-auto">
        {/* Back Arrow */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-3">
            <span className="font-bold">SOS</span>
          </div>
          <h1 className={`text-3xl font-extrabold ${themeClasses.text}`}>Offline SOS</h1>
          <p className={themeClasses.textSecondary}>Send emergency SMS with GPS coordinates even without internet</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className={`${themeClasses.card} rounded-2xl shadow p-6 border`}>
            <h2 className={`font-semibold ${themeClasses.text} mb-4`}>Emergency SOS</h2>
            <div className="flex items-center justify-center my-6">
              <button 
                onClick={triggerOfflineSOS}
                className="w-24 h-24 rounded-full bg-rose-500 hover:bg-rose-600 text-white font-bold shadow-lg transition-all duration-200 hover:scale-105"
              >
                SOS
              </button>
            </div>
            <div className={`text-sm ${themeClasses.text}`}>Emergency Message Template:</div>
            <div className={`mt-2 p-3 rounded-lg bg-gray-50 border border-gray-200 text-sm ${themeClasses.textSecondary}`}>{template}</div>
            <ul className={`mt-4 space-y-2 text-sm ${themeClasses.textSecondary}`}>
              <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-green-600 mr-2" /> Works without internet connection</li>
              <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-green-600 mr-2" /> Includes GPS coordinates automatically</li>
              <li className="flex items-center"><CheckCircle2 className="w-4 h-4 text-green-600 mr-2" /> Uses your regular SIM balance</li>
            </ul>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className={`font-semibold ${themeClasses.text}`}>Emergency Contacts</h2>
              <button 
                onClick={() => setShowAddForm(true)}
                className="flex items-center space-x-1 px-3 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Contact</span>
              </button>
            </div>
            {/* Add Contact Form */}
            {showAddForm && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className={`font-medium ${themeClasses.text} mb-3`}>Add Emergency Contact</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={newContact.name}
                    onChange={(e) => setNewContact({...newContact, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number *"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({...newContact, phone: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email Address (optional)"
                    value={newContact.email}
                    onChange={(e) => setNewContact({...newContact, email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                  />
                  <div className="flex space-x-2">
                    <button
                      onClick={handleAddContact}
                      disabled={!newContact.name || !newContact.phone}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm transition-colors"
                    >
                      Add Contact
                    </button>
                    <button
                      onClick={() => {
                        setShowAddForm(false);
                        setNewContact({ name: '', phone: '', email: '' });
                      }}
                      className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 text-sm transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {contacts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Phone className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm">No emergency contacts added yet.</p>
                  <p className="text-xs">Add contacts to enable offline SOS.</p>
                </div>
              ) : (
                contacts.map(c => (
                  <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
                    <div className="text-sm flex-1">
                      <div className="font-medium text-gray-800">{c.name}</div>
                      <div className="text-gray-600 flex items-center space-x-3">
                        <span className="flex items-center">
                          <Phone className="w-3 h-3 mr-1" />
                          {c.phone}
                        </span>
                        {c.email && (
                          <span className="flex items-center">
                            <Mail className="w-3 h-3 mr-1" />
                            {c.email}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-700">Priority {c.priority}</span>
                      <button
                        onClick={() => handleDeleteContact(c.id)}
                        className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {contacts.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">How it works:</h3>
                <div className="space-y-1 text-xs text-gray-600">
                  <div className="flex items-center p-2 bg-green-50 rounded border border-green-200">
                    <CheckCircle2 className="w-3 h-3 mr-2 text-green-600" />
                    <span>Click SOS to open SMS/Email apps</span>
                  </div>
                  <div className="flex items-center p-2 bg-blue-50 rounded border border-blue-200">
                    <CheckCircle2 className="w-3 h-3 mr-2 text-blue-600" />
                    <span>Messages include your GPS location</span>
                  </div>
                  <div className="flex items-center p-2 bg-purple-50 rounded border border-purple-200">
                    <CheckCircle2 className="w-3 h-3 mr-2 text-purple-600" />
                    <span>Works without internet connection</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="bg-white rounded-2xl shadow p-6 border border-gray-100 text-center">
            <div className="w-10 h-10 mx-auto rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-2">📶</div>
            <div className="font-semibold">No Internet Required</div>
            <div className="text-sm text-gray-600">Works with basic cellular connection for SMS</div>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 border border-gray-100 text-center">
            <div className="w-10 h-10 mx-auto rounded-lg bg-green-100 text-green-600 flex items-center justify-center mb-2">📍</div>
            <div className="font-semibold">GPS Coordinates</div>
            <div className="text-sm text-gray-600">Automatically includes your location in messages</div>
          </div>
          <div className="bg-white rounded-2xl shadow p-6 border border-gray-100 text-center">
            <div className="w-10 h-10 mx-auto rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center mb-2">⚙️</div>
            <div className="font-semibold">Customizable</div>
            <div className="text-sm text-gray-600">Personalize message and contact priorities</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OfflineSOSPage;


