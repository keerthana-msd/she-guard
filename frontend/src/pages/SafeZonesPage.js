import { useState, useEffect } from 'react';
import { Navigation, Route, Send, Clock, Shield, MapPin, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { api } from '../utils/api';

const SafeZonesPage = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  
  // Safety Path Advisor state
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [travelTime, setTravelTime] = useState('');
  const [routeQuery, setRouteQuery] = useState('');
  const [routeAnalysis, setRouteAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [recentRoutes, setRecentRoutes] = useState([]);
  
  // Load recent routes from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('recentRoutes');
    if (saved) {
      try {
        setRecentRoutes(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load recent routes:', e);
      }
    }
  }, []);
  
  const quickRoutes = [
    { from: 'Koramangala', to: 'Majestic', time: 'Evening' },
    { from: 'MG Road', to: 'Electronic City', time: 'Night' },
    { from: 'Indiranagar', to: 'Whitefield', time: 'Morning' },
    { from: 'Brigade Road', to: 'Airport', time: 'Late Night' }
  ];
  
  const analyzeRoute = async () => {
    if (!fromLocation.trim() || !toLocation.trim()) {
      alert('Please enter both starting point and destination');
      return;
    }

    setIsAnalyzing(true);
    
    // Build query from inputs
    const time = travelTime || 'now';
    const query = `Going from ${fromLocation} to ${toLocation} at ${time}`;
    
    try {
      const response = await api.post('/chat/ask', { question: query });
      
      console.log('Backend response:', response.data); // Debug log
      
      // Check if route_analysis exists in response
      if (response.data?.route_analysis) {
        setRouteAnalysis(response.data.route_analysis);
        saveRoute(response.data.route_analysis);
      } else if (response.data?.answer) {
        // Fallback: Create analysis from answer text
        setRouteAnalysis({
          from: fromLocation,
          to: toLocation,
          travel_time: time,
          safety_score: 0.6,
          risk_level: 'medium',
          recommendations: [
            'Unable to get detailed analysis',
            'Use main roads and well-lit areas',
            'Share your live location with guardians',
            'Keep emergency contacts ready'
          ],
          safety_tips: [
            'Stay alert and trust your instincts',
            'Avoid isolated areas',
            'Use reliable transportation',
            'Keep phone charged'
          ]
        });
        saveRoute({
          from: fromLocation,
          to: toLocation,
          travel_time: time,
          safety_score: 0.6,
          risk_level: 'medium'
        });
      } else {
        // Default fallback
        setRouteAnalysis({
          from: fromLocation,
          to: toLocation,
          travel_time: time,
          safety_score: 0.6,
          risk_level: 'medium',
          recommendations: [
            '⚠️ General Safety Recommendations:',
            '• Use well-lit main roads',
            '• Share location with trusted contacts',
            '• Stay aware of surroundings',
            '• Keep emergency numbers ready'
          ],
          safety_tips: [
            'Trust your instincts',
            'Avoid shortcuts through isolated areas',
            'Use reliable transportation services',
            'Keep your phone charged and accessible'
          ]
        });
        saveRoute({
          from: fromLocation,
          to: toLocation,
          travel_time: time,
          safety_score: 0.6,
          risk_level: 'medium'
        });
      }
    } catch (e) {
      console.error('Route analysis failed:', e);
      
      // Show fallback analysis even on error
      setRouteAnalysis({
        from: fromLocation,
        to: toLocation,
        travel_time: time,
        safety_score: 0.6,
        risk_level: 'medium',
        recommendations: [
          '⚠️ Could not connect to analysis service',
          '🛡️ General Safety Tips:',
          '• Use well-lit, populated routes',
          '• Share live location with guardians',
          '• Keep emergency contacts accessible',
          '• Trust your instincts'
        ],
        safety_tips: [
          'Stay alert and aware',
          'Avoid isolated areas',
          'Use trusted transportation',
          'Keep phone charged'
        ]
      });
    } finally {
      setIsAnalyzing(false);
    }
  };
  
  const saveRoute = (analysis) => {
    const newRoute = {
      id: Date.now(),
      from: analysis.from,
      to: analysis.to,
      time: analysis.travel_time,
      safety_score: analysis.safety_score,
      risk_level: analysis.risk_level,
      timestamp: new Date().toISOString()
    };
    
    const updated = [newRoute, ...recentRoutes.slice(0, 4)];
    setRecentRoutes(updated);
    localStorage.setItem('recentRoutes', JSON.stringify(updated));
  };
  
  const useQuickRoute = (route) => {
    setFromLocation(route.from);
    setToLocation(route.to);
    setTravelTime(route.time);
  };
  
  const getRiskColor = (risk_level) => {
    switch (risk_level) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-orange-600 bg-orange-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSafetyEmoji = (score) => {
    if (score >= 0.7) return '🟢';
    if (score >= 0.4) return '🟡';
    return '🔴';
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
          <div className="w-12 h-12 mx-auto rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-3">
            <Navigation className="w-6 h-6" />
          </div>
          <h1 className={`text-3xl font-extrabold ${themeClasses.text}`}>Safety Path Advisor</h1>
          <p className={themeClasses.textSecondary}>AI-powered route analysis for safer travel planning</p>
        </div>
        
        {/* Route Input */}
        <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border} mb-6`}>
          <h3 className={`text-xl font-bold ${themeClasses.text} mb-4`}>Plan Your Safe Route</h3>
          
          <div className="space-y-4">
            {/* From Location */}
            <div>
              <label className={`block text-sm font-medium ${themeClasses.text} mb-2 flex items-center`}>
                <MapPin className="w-4 h-4 mr-1 text-green-600" />
                From (Starting Point)
              </label>
              <input
                type="text"
                value={fromLocation}
                onChange={(e) => setFromLocation(e.target.value)}
                placeholder="e.g., Koramangala, MG Road, Indiranagar"
                className={`w-full p-3 border ${themeClasses.border} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${themeClasses.input}`}
              />
            </div>
            
            {/* To Location */}
            <div>
              <label className={`block text-sm font-medium ${themeClasses.text} mb-2 flex items-center`}>
                <MapPin className="w-4 h-4 mr-1 text-red-600" />
                To (Destination)
              </label>
              <input
                type="text"
                value={toLocation}
                onChange={(e) => setToLocation(e.target.value)}
                placeholder="e.g., Majestic, Airport, Electronic City"
                className={`w-full p-3 border ${themeClasses.border} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${themeClasses.input}`}
              />
            </div>
            
            {/* Travel Time */}
            <div>
              <label className={`block text-sm font-medium ${themeClasses.text} mb-2 flex items-center`}>
                <Clock className="w-4 h-4 mr-1 text-blue-600" />
                Travel Time (Optional)
              </label>
              <input
                type="text"
                value={travelTime}
                onChange={(e) => setTravelTime(e.target.value)}
                placeholder="e.g., 9pm, Evening, Night, or leave empty for now"
                className={`w-full p-3 border ${themeClasses.border} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${themeClasses.input}`}
              />
            </div>
            
            <button
              onClick={analyzeRoute}
              disabled={isAnalyzing}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <Send className="w-5 h-5" />
              )}
              <span>{isAnalyzing ? 'Analyzing Route...' : 'Check Safety'}</span>
            </button>
          </div>
        </div>

        {/* Quick Route Options */}
        <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border} mb-6`}>
          <h3 className={`text-lg font-semibold ${themeClasses.text} mb-4`}>Quick Route Analysis</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {quickRoutes.map((route, index) => (
              <button
                key={index}
                onClick={() => useQuickRoute(route)}
                className={`p-3 rounded-lg border ${themeClasses.border} hover:${themeClasses.cardHover} transition-colors text-left`}
              >
                <div className={`text-sm font-medium ${themeClasses.text}`}>
                  {route.from} → {route.to}
                </div>
                <div className={`text-xs ${themeClasses.textSecondary}`}>{route.time}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Route Analysis Results */}
        {routeAnalysis && (
          <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border} mb-6`}>
            <h3 className={`text-xl font-bold ${themeClasses.text} mb-4 flex items-center`}>
              <Route className="w-5 h-5 mr-2 text-blue-600" />
              Route Safety Analysis
            </h3>
            
            <div className="space-y-4">
              {/* Route Summary */}
              <div className={`p-4 rounded-lg ${themeClasses.cardHover} border ${themeClasses.border}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className={`text-lg font-semibold ${themeClasses.text}`}>
                    {routeAnalysis.from} → {routeAnalysis.to}
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{getSafetyEmoji(routeAnalysis.safety_score)}</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(routeAnalysis.risk_level)}`}>
                      {routeAnalysis.risk_level?.toUpperCase()} RISK
                    </span>
                  </div>
                </div>
                <div className={`text-sm ${themeClasses.textSecondary}`}>
                  Safety Score: {((routeAnalysis.safety_score || 0.6) * 100).toFixed(0)}%
                </div>
              </div>

              {/* Recommendations */}
              {routeAnalysis.recommendations && routeAnalysis.recommendations.length > 0 && (
                <div>
                  <h4 className={`font-semibold ${themeClasses.text} mb-2`}>🛡️ Safety Recommendations:</h4>
                  <div className="space-y-2">
                    {routeAnalysis.recommendations.map((rec, index) => (
                      <div key={index} className={`p-3 rounded-lg bg-blue-50 border border-blue-200`}>
                        <p className="text-sm text-blue-800">{rec}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Safety Tips */}
              {routeAnalysis.safety_tips && routeAnalysis.safety_tips.length > 0 && (
                <div>
                  <h4 className={`font-semibold ${themeClasses.text} mb-2`}>💡 Safety Tips:</h4>
                  <div className="grid md:grid-cols-2 gap-2">
                    {routeAnalysis.safety_tips.map((tip, index) => (
                      <div key={index} className="flex items-start space-x-2 p-2 rounded bg-green-50">
                        <span className="text-green-600 mt-0.5">•</span>
                        <p className="text-sm text-green-800">{tip}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Recent Routes */}
        {recentRoutes.length > 0 && (
          <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border} mb-6`}>
            <h3 className={`text-lg font-semibold ${themeClasses.text} mb-4 flex items-center`}>
              <Clock className="w-5 h-5 mr-2 text-gray-600" />
              Recent Route Analyses
            </h3>
            
            <div className="space-y-3">
              {recentRoutes.map(route => (
                <div key={route.id} className={`p-3 rounded-lg ${themeClasses.cardHover} border ${themeClasses.border}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className={`text-sm font-medium ${themeClasses.text}`}>
                        {route.from} → {route.to}
                      </div>
                      <div className={`text-xs ${themeClasses.textSecondary}`}>
                        {route.time} • Safety: {(route.safety_score * 100).toFixed(0)}%
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getRiskColor(route.risk_level)}`}>
                      {route.risk_level}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Safety Features */}
        <div className={`${themeClasses.card} rounded-2xl shadow-xl p-6 border ${themeClasses.border}`}>
          <h3 className={`text-lg font-semibold ${themeClasses.text} mb-4`}>Safety Features</h3>
          
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 rounded-lg bg-blue-50">
              <div className="w-10 h-10 mx-auto rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
                <Navigation className="w-5 h-5" />
              </div>
              <div className={`font-semibold ${themeClasses.text} text-center`}>AI Route Analysis</div>
              <div className={`text-sm ${themeClasses.textSecondary} text-center`}>Smart safety recommendations for your travel routes</div>
            </div>
            <div className="p-4 rounded-lg bg-green-50">
              <div className="w-10 h-10 mx-auto rounded-lg bg-green-100 text-green-600 flex items-center justify-center mb-2">
                <Shield className="w-5 h-5" />
              </div>
              <div className={`font-semibold ${themeClasses.text} text-center`}>Real-time Safety</div>
              <div className={`text-sm ${themeClasses.textSecondary} text-center`}>Live location sharing and emergency alerts</div>
            </div>
            <div className="p-4 rounded-lg bg-orange-50">
              <div className="w-10 h-10 mx-auto rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center mb-2">
                <MapPin className="w-5 h-5" />
              </div>
              <div className={`font-semibold ${themeClasses.text} text-center`}>Location Intelligence</div>
              <div className={`text-sm ${themeClasses.textSecondary} text-center`}>Context-aware safety based on time and location</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SafeZonesPage;