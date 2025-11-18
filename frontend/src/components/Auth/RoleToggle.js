import { motion } from 'framer-motion';
import { User, Shield } from 'lucide-react';

const RoleToggle = ({ selectedRole, onRoleChange }) => {
  return (
    <div className="relative">
      <div className="flex bg-white/10 rounded-xl p-1 backdrop-blur-sm">
        <motion.button
          className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-300 ${
            selectedRole === 'user'
              ? 'bg-white text-purple-800 shadow-lg'
              : 'text-white hover:bg-white/10'
          }`}
          onClick={() => onRoleChange('user')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <User className="w-4 h-4" />
          <span>User</span>
        </motion.button>
        
        <motion.button
          className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-all duration-300 ${
            selectedRole === 'admin'
              ? 'bg-white text-purple-800 shadow-lg'
              : 'text-white hover:bg-white/10'
          }`}
          onClick={() => onRoleChange('admin')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Shield className="w-4 h-4" />
          <span>Admin</span>
        </motion.button>
      </div>
    </div>
  );
};

export default RoleToggle;