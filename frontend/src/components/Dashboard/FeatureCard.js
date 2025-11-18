import { motion } from 'framer-motion';

const FeatureCard = ({ icon: Icon, title, description, colorClass, onClick }) => {
  return (
    <motion.button
      onClick={onClick}
      className="w-full text-left bg-white rounded-2xl shadow-md hover:shadow-lg border border-gray-100 p-6 transition-all duration-200"
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-start space-x-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClass}`}> 
          {Icon && <Icon className="w-5 h-5 text-white" />}
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-800 mb-1">{title}</h4>
          <p className="text-sm text-gray-600 leading-relaxed">{description}</p>
          <div className="mt-3 text-sm text-rose-500 font-medium">Learn More →</div>
        </div>
      </div>
    </motion.button>
  );
};

export default FeatureCard;


