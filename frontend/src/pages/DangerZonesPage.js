import { useState } from 'react';
import { Scale, MessageCircle, Send, Phone, BookOpen, Heart, AlertCircle, FileText, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { api } from '../utils/api';

const LegalSupportPage = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);

  const quickQuestions = [
    { text: 'What are my legal rights?', category: 'legal' },
    { text: 'How to file FIR?', category: 'complaint' },
    { text: 'Need counseling support', category: 'mental_health' },
    { text: 'Workplace harassment help', category: 'workplace' },
    { text: 'Emergency helpline numbers', category: 'helplines' },
    { text: 'Evidence collection guidance', category: 'evidence' }
  ];

  const legalResources = [
    { title: 'IPC Section 354A', description: 'Sexual Harassment Laws', icon: Scale },
    { title: 'POSH Act 2013', description: 'Workplace Protection', icon: FileText },
    { title: 'Women Helplines', description: '1091, 181, 7827170170', icon: Phone },
    { title: 'Mental Health Support', description: 'Counseling & Therapy', icon: Heart }
  ];

  const emergencyContacts = [
    { number: '100', service: 'Police Emergency' },
    { number: '1091', service: 'Women Helpline' },
    { number: '181', service: 'Women Helpline (24x7)' },
    { number: '1098', service: 'Child Helpline' },
    { number: '1076', service: 'Domestic Violence' },
    { number: '9152987821', service: 'iCall Counseling' }
  ];

  const askLegalQuestion = async () => {
    if (!query.trim()) {
      alert('Please enter your question about legal rights, procedures, or support');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/chat/ask', { question: query });
      
      const newChat = {
        id: Date.now(),
        question: query,
        answer: response.data?.answer || 'No response received',
        legal_support: response.data?.legal_support,
        timestamp: new Date().toISOString()
      };
      
      setChatHistory(prev => [newChat, ...prev]);
      setResponse(newChat);
      setQuery('');
    } catch (e) {
      console.error('Legal support query failed:', e);
      alert('Failed to get legal support. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const useQuickQuestion = (questionText) => {
    setQuery(questionText);
  };

  const callHelpline = (number) => {
    window.open(`tel:${number}`);
  };

  return (
    <div className={`min-h-screen ${themeClasses.background} p-4 sm:p-6`}>
      <div className="max-w-4xl mx-auto">
        {/* Back Arrow */}
        <button
          onClick={() => navigate(-1)}
          className="mb-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-3">
            <Scale className="w-6 h-6" />
          </div>
          <h1 className={`text-3xl font-extrabold ${themeClasses.text}`}>Legal & Emotional Support</h1>
          <p className={themeClasses.textSecondary}>AI-powered guidance on legal rights, procedures, and mental health support</p>
        </div>
        
        {/* Query Input */}
        <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border} mb-6`}>
          <h3 className={`text-xl font-bold ${themeClasses.text} mb-4 flex items-center`}>
            <MessageCircle className="w-5 h-5 mr-2 text-purple-600" />
            Ask Legal & Support Questions
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className={`block text-sm font-medium ${themeClasses.text} mb-2`}>What do you need help with?</label>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='e.g., "What are my rights under IPC 354A?" or "How to file harassment complaint?" or "Need counseling support"'
                className={`w-full p-4 border ${themeClasses.border} rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${themeClasses.input}`}
                rows={3}
              />
            </div>
            
            <button
              onClick={askLegalQuestion}
              disabled={isLoading}
              className="w-full bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <Send className="w-5 h-5" />
              )}
              <span>{isLoading ? 'Getting Legal Guidance...' : 'Get Legal Support'}</span>
            </button>
          </div>
        </div>

        {/* Quick Questions */}
        <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border} mb-6`}>
          <h3 className={`text-lg font-semibold ${themeClasses.text} mb-4`}>Quick Legal Questions</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => useQuickQuestion(question.text)}
                className={`p-3 rounded-lg border ${themeClasses.border} hover:${themeClasses.cardHover} transition-colors text-left text-sm`}
              >
                <div className={`font-medium ${themeClasses.text}`}>
                  {question.text}
                </div>
                <div className={`text-xs ${themeClasses.textSecondary} capitalize`}>{question.category.replace('_', ' ')}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Response Display */}
        {response && (
          <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border} mb-6`}>
            <h3 className={`text-xl font-bold ${themeClasses.text} mb-4 flex items-center`}>
              <BookOpen className="w-5 h-5 mr-2 text-purple-600" />
              Legal Guidance & Support
            </h3>
            
            <div className={`p-4 rounded-lg ${themeClasses.cardHover} border ${themeClasses.border} mb-4`}>
              <div className={`text-sm font-medium ${themeClasses.text} mb-2`}>
                Your Question: "{response.question}"
              </div>
              <div className={`text-sm ${themeClasses.textSecondary} whitespace-pre-line`}>
                {response.answer.replace('Shakthi: ', '')}
              </div>
            </div>

            {/* Helplines */}
            {response.legal_support?.helplines && Object.keys(response.legal_support.helplines).length > 0 && (
              <div className="mb-4">
                <h4 className={`font-semibold ${themeClasses.text} mb-2`}>📞 Relevant Helplines:</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {Object.entries(response.legal_support.helplines).map(([number, service]) => (
                    <button
                      key={number}
                      onClick={() => callHelpline(number)}
                      className="flex items-center justify-between p-2 rounded bg-green-50 border border-green-200 hover:bg-green-100 transition-colors"
                    >
                      <span className="text-sm text-green-800">{service}</span>
                      <span className="text-sm font-mono text-green-600">{number}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Next Steps */}
            {response.legal_support?.next_steps && response.legal_support.next_steps.length > 0 && (
              <div>
                <h4 className={`font-semibold ${themeClasses.text} mb-2`}>📋 Recommended Next Steps:</h4>
                <div className="space-y-2">
                  {response.legal_support.next_steps.map((step, index) => (
                    <div key={index} className="flex items-start space-x-2 p-2 rounded bg-blue-50">
                      <span className="text-blue-600 mt-0.5">{index + 1}.</span>
                      <p className="text-sm text-blue-800">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Legal Resources */}
        <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border} mb-6`}>
          <h3 className={`text-lg font-semibold ${themeClasses.text} mb-4`}>Legal Resources & Information</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            {legalResources.map((resource, index) => {
              const Icon = resource.icon;
              return (
                <div key={index} className="p-4 rounded-lg bg-purple-50 border border-purple-200">
                  <div className="flex items-center space-x-3 mb-2">
                    <Icon className="w-5 h-5 text-purple-600" />
                    <div className={`font-semibold ${themeClasses.text}`}>{resource.title}</div>
                  </div>
                  <div className={`text-sm ${themeClasses.textSecondary}`}>{resource.description}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border}`}>
          <h3 className={`text-lg font-semibold ${themeClasses.text} mb-4 flex items-center`}>
            <Phone className="w-5 h-5 mr-2 text-red-600" />
            Emergency Helplines
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {emergencyContacts.map((contact, index) => (
              <button
                key={index}
                onClick={() => callHelpline(contact.number)}
                className="flex items-center justify-between p-3 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 transition-colors"
              >
                <div className="text-left">
                  <div className="font-semibold text-red-800">{contact.service}</div>
                  <div className="text-sm text-red-600">Tap to call</div>
                </div>
                <div className="font-mono text-lg text-red-700">{contact.number}</div>
              </button>
            ))}
          </div>
          
          <div className="mt-4 p-3 rounded-lg bg-yellow-50 border border-yellow-200">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Important:</p>
                <p>In immediate danger, call 100 (Police) or 112 (Emergency). These helplines provide confidential support and guidance. Your safety and well-being are the priority.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalSupportPage;