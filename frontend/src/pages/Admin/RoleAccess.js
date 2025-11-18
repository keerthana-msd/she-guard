import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, Key, Plus, Edit2, Trash2, Eye, EyeOff, Search, Filter } from 'lucide-react';
import DataTable from '../../components/Admin/DataTable';

const RoleAccess = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [modalType, setModalType] = useState('user'); // 'user' or 'role'

  const [users, setUsers] = useState([
    {
      id: 1,
      name: 'John Admin',
      email: 'john@sheguard.com',
      role: 'Super Admin',
      department: 'Administration',
      status: 'Active',
      lastLogin: '2024-01-15 10:30 AM',
      permissions: ['all'],
      createdAt: '2024-01-01'
    },
    {
      id: 2,
      name: 'Officer Sarah',
      email: 'sarah@police.gov',
      role: 'Police Officer',
      department: 'Law Enforcement',
      status: 'Active',
      lastLogin: '2024-01-15 09:15 AM',
      permissions: ['incidents', 'users', 'evidence'],
      createdAt: '2024-01-05'
    },
    {
      id: 3,
      name: 'Dr. Maria NGO',
      email: 'maria@womensafety.org',
      role: 'NGO Partner',
      department: 'Support Services',
      status: 'Active',
      lastLogin: '2024-01-14 02:45 PM',
      permissions: ['volunteers', 'feedback', 'analytics'],
      createdAt: '2024-01-10'
    },
    {
      id: 4,
      name: 'Mike Moderator',
      email: 'mike@sheguard.com',
      role: 'Content Moderator',
      department: 'Operations',
      status: 'Inactive',
      lastLogin: '2024-01-12 11:20 AM',
      permissions: ['incidents', 'feedback'],
      createdAt: '2024-01-08'
    }
  ]);

  const [roles, setRoles] = useState([
    {
      id: 1,
      name: 'Super Admin',
      description: 'Full system access and control',
      permissions: ['all'],
      userCount: 1,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    },
    {
      id: 2,
      name: 'Police Officer',
      description: 'Law enforcement personnel with incident management access',
      permissions: ['incidents', 'users', 'evidence', 'emergency'],
      userCount: 15,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-10'
    },
    {
      id: 3,
      name: 'NGO Partner',
      description: 'NGO representatives with volunteer and support access',
      permissions: ['volunteers', 'feedback', 'analytics'],
      userCount: 8,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-05'
    },
    {
      id: 4,
      name: 'Content Moderator',
      description: 'Content review and moderation capabilities',
      permissions: ['incidents', 'feedback', 'evidence'],
      userCount: 3,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-12'
    }
  ]);

  const availablePermissions = [
    { id: 'all', name: 'All Permissions', description: 'Complete system access' },
    { id: 'users', name: 'User Management', description: 'Manage user accounts and profiles' },
    { id: 'incidents', name: 'Incident Reports', description: 'View and manage incident reports' },
    { id: 'heatmap', name: 'Heatmap Access', description: 'View safety heatmaps and danger zones' },
    { id: 'volunteers', name: 'Volunteer Management', description: 'Manage community volunteers' },
    { id: 'alerts', name: 'Alerts & Notifications', description: 'Send and manage alerts' },
    { id: 'evidence', name: 'Evidence Repository', description: 'Access evidence files and media' },
    { id: 'feedback', name: 'Feedback & Support', description: 'Handle user feedback and support' },
    { id: 'analytics', name: 'Analytics & Reports', description: 'View analytics and generate reports' },
    { id: 'emergency', name: 'Emergency Services', description: 'Manage emergency service directory' }
  ];

  const userColumns = [
    {
      header: 'User',
      accessor: 'name',
      render: (value, row) => (
        <div>
          <div className="font-semibold text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{row.email}</div>
        </div>
      )
    },
    {
      header: 'Role',
      accessor: 'role',
      render: (value, row) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{row.department}</div>
        </div>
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
    },
    {
      header: 'Last Login',
      accessor: 'lastLogin',
      render: (value) => (
        <span className="text-sm text-gray-600">{value}</span>
      )
    },
    {
      header: 'Permissions',
      accessor: 'permissions',
      render: (value) => (
        <div className="flex flex-wrap gap-1">
          {value.includes('all') ? (
            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">All Access</span>
          ) : (
            value.slice(0, 2).map(perm => (
              <span key={perm} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                {availablePermissions.find(p => p.id === perm)?.name.split(' ')[0] || perm}
              </span>
            ))
          )}
          {value.length > 2 && !value.includes('all') && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">+{value.length - 2}</span>
          )}
        </div>
      )
    }
  ];

  const roleColumns = [
    {
      header: 'Role Name',
      accessor: 'name',
      render: (value, row) => (
        <div>
          <div className="font-semibold text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{row.description}</div>
        </div>
      )
    },
    {
      header: 'Users',
      accessor: 'userCount',
      render: (value) => (
        <span className="font-semibold text-gray-900">{value}</span>
      )
    },
    {
      header: 'Permissions',
      accessor: 'permissions',
      render: (value) => (
        <div className="flex flex-wrap gap-1">
          {value.includes('all') ? (
            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">All Permissions</span>
          ) : (
            value.slice(0, 3).map(perm => (
              <span key={perm} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                {availablePermissions.find(p => p.id === perm)?.name.split(' ')[0] || perm}
              </span>
            ))
          )}
          {value.length > 3 && !value.includes('all') && (
            <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">+{value.length - 3}</span>
          )}
        </div>
      )
    },
    {
      header: 'Last Updated',
      accessor: 'updatedAt',
      render: (value) => (
        <span className="text-sm text-gray-600">{value}</span>
      )
    }
  ];

  const handleAddUser = (userData) => {
    const newUser = {
      id: users.length + 1,
      ...userData,
      lastLogin: 'Never',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setUsers([...users, newUser]);
    setShowAddModal(false);
  };

  const handleAddRole = (roleData) => {
    const newRole = {
      id: roles.length + 1,
      ...roleData,
      userCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0]
    };
    setRoles([...roles, newRole]);
    setShowAddModal(false);
  };

  const handleEditUser = (userData) => {
    setUsers(users.map(user => 
      user.id === editingItem.id ? { ...user, ...userData } : user
    ));
    setEditingItem(null);
  };

  const handleEditRole = (roleData) => {
    setRoles(roles.map(role => 
      role.id === editingItem.id 
        ? { ...role, ...roleData, updatedAt: new Date().toISOString().split('T')[0] }
        : role
    ));
    setEditingItem(null);
  };

  const handleDeleteUser = (userId) => {
    setUsers(users.filter(user => user.id !== userId));
  };

  const handleDeleteRole = (roleId) => {
    setRoles(roles.filter(role => role.id !== roleId));
  };

  const userActions = (row) => (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => {
          setEditingItem(row);
          setModalType('user');
        }}
        className="p-1 text-blue-600 hover:bg-blue-100 rounded"
      >
        <Edit2 size={16} />
      </button>
      <button
        onClick={() => handleDeleteUser(row.id)}
        className="p-1 text-red-600 hover:bg-red-100 rounded"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  const roleActions = (row) => (
    <div className="flex items-center space-x-2">
      <button
        onClick={() => {
          setEditingItem(row);
          setModalType('role');
        }}
        className="p-1 text-blue-600 hover:bg-blue-100 rounded"
      >
        <Edit2 size={16} />
      </button>
      <button
        onClick={() => handleDeleteRole(row.id)}
        className="p-1 text-red-600 hover:bg-red-100 rounded"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  const UserRoleForm = ({ item, type, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState(item || (
      type === 'user' 
        ? { name: '', email: '', role: '', department: '', status: 'Active', permissions: [] }
        : { name: '', description: '', permissions: [] }
    ));

    const handleSubmit = (e) => {
      e.preventDefault();
      onSubmit(formData);
    };

    const handlePermissionToggle = (permissionId) => {
      if (permissionId === 'all') {
        setFormData({
          ...formData,
          permissions: formData.permissions.includes('all') ? [] : ['all']
        });
      } else {
        const newPermissions = formData.permissions.includes(permissionId)
          ? formData.permissions.filter(p => p !== permissionId && p !== 'all')
          : [...formData.permissions.filter(p => p !== 'all'), permissionId];
        setFormData({ ...formData, permissions: newPermissions });
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {item ? `Edit ${type === 'user' ? 'User' : 'Role'}` : `Add New ${type === 'user' ? 'User' : 'Role'}`}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            {type === 'user' ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select Role</option>
                      {roles.map(role => (
                        <option key={role.id} value={role.name}>{role.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({...formData, department: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={3}
                    required
                  />
                </div>
              </>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Permissions</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                {availablePermissions.map(permission => (
                  <div key={permission.id} className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id={permission.id}
                      checked={formData.permissions.includes(permission.id)}
                      onChange={() => handlePermissionToggle(permission.id)}
                      className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <div className="flex-1">
                      <label htmlFor={permission.id} className="text-sm font-medium text-gray-700 cursor-pointer">
                        {permission.name}
                      </label>
                      <p className="text-xs text-gray-500">{permission.description}</p>
                    </div>
                  </div>
                ))}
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
                {item ? 'Update' : 'Add'} {type === 'user' ? 'User' : 'Role'}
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
          <h1 className="text-3xl font-bold text-gray-900">Role-Based Access Control</h1>
          <p className="text-gray-600 mt-2">Manage user roles and permissions for secure access</p>
        </div>
        <button
          onClick={() => {
            setShowAddModal(true);
            setModalType(activeTab === 'users' ? 'user' : 'role');
          }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus size={16} className="mr-2" />
          Add {activeTab === 'users' ? 'User' : 'Role'}
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{users.length}</p>
            </div>
            <Users className="text-blue-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-3xl font-bold text-green-600">{users.filter(u => u.status === 'Active').length}</p>
            </div>
            <Shield className="text-green-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Roles</p>
              <p className="text-3xl font-bold text-purple-600">{roles.length}</p>
            </div>
            <Key className="text-purple-600" size={24} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Permissions</p>
              <p className="text-3xl font-bold text-orange-600">{availablePermissions.length}</p>
            </div>
            <Eye className="text-orange-600" size={24} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('users')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Users Management
            </button>
            <button
              onClick={() => setActiveTab('roles')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'roles'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Roles & Permissions
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'users' ? (
            <DataTable
              columns={userColumns}
              data={users}
              actions={userActions}
              searchable={true}
              filterable={true}
              exportable={true}
            />
          ) : (
            <DataTable
              columns={roleColumns}
              data={roles}
              actions={roleActions}
              searchable={true}
              filterable={true}
              exportable={true}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      {showAddModal && (
        <UserRoleForm
          type={modalType}
          onSubmit={modalType === 'user' ? handleAddUser : handleAddRole}
          onCancel={() => setShowAddModal(false)}
        />
      )}

      {editingItem && (
        <UserRoleForm
          item={editingItem}
          type={modalType}
          onSubmit={modalType === 'user' ? handleEditUser : handleEditRole}
          onCancel={() => setEditingItem(null)}
        />
      )}
    </motion.div>
  );
};

export default RoleAccess;