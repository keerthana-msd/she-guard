import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, ChevronRight } from 'lucide-react';

const SafetyTip = () => {
  const [currentTip, setCurrentTip] = useState(0);

  const safetyTips = [
    {
      title: "Trust Your Instincts",
      content: "If something feels wrong, it probably is. Don't ignore your gut feelings about people or situations.",
      category: "Awareness"
    },
    {
      title: "Stay Connected",
      content: "Always let someone know where you're going and when you expect to return. Keep your phone charged.",
      category: "Communication"
    },
    {
      title: "Be Aware of Your Surroundings",
      content: "Avoid distractions like headphones or phones when walking alone, especially at night.",
      category: "Awareness"
    },
    {
      title: "Use Well-Lit Routes",
      content: "Stick to well-lit, populated areas when walking alone. Avoid shortcuts through dark or isolated areas.",
      category: "Navigation"
    },
    {
      title: "Keep Emergency Contacts Ready",
      content: "Have emergency contacts easily accessible and consider sharing your location with trusted friends.",
      category: "Preparation"
    },
    {
      title: "Learn Basic Self-Defense",
      content: "Consider taking a self-defense class to build confidence and learn protective techniques.",
      category: "Skills"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % safetyTips.length);
    }, 10000); // Change tip every 10 seconds

    return () => clearInterval(timer);
  }, [safetyTips.length]);

  const nextTip = () => {
    setCurrentTip((prev) => (prev + 1) % safetyTips.length);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg">
            <Lightbulb className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800">Safety Tip</h3>
        </div>
        <button
          onClick={nextTip}
          className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <motion.div
        key={currentTip}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.5 }}
        className="space-y-3"
      >
        <div className="flex items-center space-x-2">
          <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs font-medium rounded-full">
            {safetyTips[currentTip].category}
          </span>
        </div>
        
        <h4 className="font-semibold text-gray-800">
          {safetyTips[currentTip].title}
        </h4>
        
        <p className="text-gray-600 text-sm leading-relaxed">
          {safetyTips[currentTip].content}
        </p>
      </motion.div>

      {/* Progress Indicators */}
      <div className="flex space-x-1 mt-4">
        {safetyTips.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentTip(index)}
            className={`w-2 h-2 rounded-full transition-colors ${
              index === currentTip ? 'bg-purple-600' : 'bg-gray-300'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default SafetyTip;