import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Scale, Heart, Phone, MessageCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const LegalSupportPage = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    try {
      const res = await fetch('/api/legal-support', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ query })
      });
      
      const data = await res.json();
      setResponse(data);
    } catch (error) {
      console.error('Error getting legal support:', error);
    } finally {
      setLoading(false);
    }
  };

  const emergencyHelplines = [
    { number: '100', name: 'Police Emergency', color: 'bg-red-500' },
    { number: '1091', name: 'Women Helpline', color: 'bg-pink-500' },
    { number: '181', name: 'Women Helpline (24x7)', color: 'bg-purple-500' },
    { number: '1098', name: 'Child Helpline', color: 'bg-blue-500' },
    { number: '1076', name: 'Domestic Violence', color: 'bg-orange-500' },
  ];

  return (
    <div className={`min-h-screen ${themeClasses.background} p-4`}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-6"
        >
          <button
            onClick={() => navigate(-1)}
            className={`p-2 rounded-lg ${themeClasses.cardBackground} hover:bg-gray-100`}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className={`text-2xl font-bold ${themeClasses.text} flex items-center gap-2`}>
              <Scale className="w-6 h-6 text-yellow-500" />
              Legal & Emotional Support
            </h1>
            <p className={`${themeClasses.textSecondary}`}>
              Get AI-powered legal guidance and emotional support
            </p>
          </div>
        </motion.div>

        {/* Emergency Helplines */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${themeClasses.cardBackground} rounded-xl p-6 mb-6 shadow-sm`}
        >
          <h2 className={`text-lg font-semibold ${themeClasses.text} mb-4 flex items-center gap-2`}>
            <Phone className="w-5 h-5 text-red-500" />
            Emergency Helplines
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {emergencyHelplines.map((helpline, index) => (
              <a
                key={index}
                href={`tel:${helpline.number}`}
                className={`${helpline.color} text-white p-3 rounded-lg hover:opacity-90 transition-opacity`}
              >
                <div className="font-bold text-lg">{helpline.number}</div>
                <div className="text-sm opacity-90">{helpline.name}</div>
              </a>
            ))}
          </div>
        </motion.div>

        {/* AI Legal Support */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`${themeClasses.cardBackground} rounded-xl p-6 shadow-sm`}
        >
          <h2 className={`text-lg font-semibold ${themeClasses.text} mb-4 flex items-center gap-2`}>
            <MessageCircle className="w-5 h-5 text-blue-500" />
            AI Legal Advisor
          </h2>
          
          <form onSubmit={handleSubmit} className="mb-6">
            <div className="flex gap-3">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about your legal rights, filing complaints, workplace harassment, etc."
                className={`flex-1 p-3 border rounded-lg ${themeClasses.inputBackground} ${themeClasses.text} focus:ring-2 focus:ring-yellow-500 focus:border-transparent`}
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Getting Help...' : 'Ask'}
              </button>
            </div>
          </form>

          {/* Quick Questions */}
          <div className="mb-6">
            <h3 className={`text-sm font-medium ${themeClasses.textSecondary} mb-3`}>
              Quick Questions:
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                'What are my legal rights?',
                'How to file FIR?',
                'Workplace harassment help',
                'Need emotional support',
                'Evidence collection tips'
              ].map((question, index) => (
                <button
                  key={index}
                  onClick={() => setQuery(question)}
                  className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          {/* Response */}
          {response && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="border-t pt-6"
            >
              <div className={`${themeClasses.text} whitespace-pre-line`}>
                {response.response}
              </div>
              
              {response.helplines && Object.keys(response.helplines).length > 0 && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-2">Relevant Helplines:</h4>
                  {Object.entries(response.helplines).map(([number, description]) => (
                    <div key={number} className="flex justify-between items-center py-1">
                      <span className="text-blue-700">{description}</span>
                      <a
                        href={`tel:${number}`}
                        className="text-blue-600 font-semibold hover:underline"
                      >
                        {number}
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {response.next_steps && response.next_steps.length > 0 && (
                <div className="mt-4 p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-800 mb-2">Next Steps:</h4>
                  <ul className="list-disc list-inside text-green-700">
                    {response.next_steps.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>

        {/* Emotional Support Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`${themeClasses.cardBackground} rounded-xl p-6 mt-6 shadow-sm`}
        >
          <h2 className={`text-lg font-semibold ${themeClasses.text} mb-4 flex items-center gap-2`}>
            <Heart className="w-5 h-5 text-pink-500" />
            Emotional Support Resources
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-pink-50 rounded-lg">
              <h3 className="font-semibold text-pink-800 mb-2">Mental Health Helplines</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>NIMHANS Helpline</span>
                  <a href="tel:08046110007" className="text-pink-600 font-semibold">080-46110007</a>
                </div>
                <div className="flex justify-between">
                  <span>Vandrevala Foundation</span>
                  <a href="tel:9999666555" className="text-pink-600 font-semibold">9999666555</a>
                </div>
                <div className="flex justify-between">
                  <span>iCall Counseling</span>
                  <a href="tel:9152987821" className="text-pink-600 font-semibold">9152987821</a>
                </div>
              </div>
            </div>
            
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-purple-800 mb-2">Self-Care Reminders</h3>
              <ul className="text-sm text-purple-700 space-y-1">
                <li>• You are not alone in this journey</li>
                <li>• What happened is not your fault</li>
                <li>• Your feelings are valid and important</li>
                <li>• Healing takes time - be gentle with yourself</li>
                <li>• You deserve respect, safety, and happiness</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LegalSupportPage;