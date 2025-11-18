import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Clock9,
  Shield,
  WifiOff,
  Camera,
  PhoneCall,
  Bot,
  Scale,
  EyeOff,
  Mic,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import FeatureCard from '../components/Dashboard/FeatureCard';

const Dashboard = () => {
  const navigate = useNavigate();
  const { getThemeClasses } = useTheme();
  const { t } = useLanguage();
  const themeClasses = getThemeClasses();

  return (
    <div className={`min-h-screen ${themeClasses.background} p-4 sm:p-6 lg:p-10`}>
      <div className="max-w-6xl mx-auto">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center pt-8 pb-12"
        >
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white shadow-sm border border-gray-100 text-xs text-gray-600 mb-4">Your Personal Safety Companion</div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-rose-500 to-orange-400">{t('dashboard.title')}</span>
          </h1>
          <p className={`max-w-2xl mx-auto ${themeClasses.textSecondary}`}>
            {t('dashboard.subtitle')}
          </p>

          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              onClick={() => navigate('/sos')}
              className="px-5 py-2.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white shadow-md"
            >
              {t('dashboard.emergencySOS')}
            </button>
            <button
              onClick={() => {
                const el = document.getElementById('toolkit');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-5 py-2.5 rounded-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 shadow-sm"
            >
              {t('dashboard.exploreFeatures')} →
            </button>
          </div>

          {/* Metrics */}
          <div className="mt-8 grid grid-cols-3 gap-6 max-w-md mx-auto text-center">
            <div>
              <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-rose-50 border border-rose-100" />
              <div className="font-bold">10+</div>
              <div className="text-xs text-gray-500">Safety Features</div>
            </div>
            <div>
              <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-orange-50 border border-orange-100" />
              <div className="font-bold">24/7</div>
              <div className="text-xs text-gray-500">Protection</div>
            </div>
            <div>
              <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-green-50 border border-green-100" />
              <div className="font-bold">100%</div>
              <div className="text-xs text-gray-500">Free to Use</div>
            </div>
          </div>
        </motion.div>

        {/* Toolkit */}
        <div id="toolkit" className="text-center mb-6">
          <h2 className={`text-2xl sm:text-3xl font-extrabold ${themeClasses.text}`}>{t('dashboard.safetyToolkit')} <span className="text-rose-500">Toolkit</span></h2>
          <p className={`${themeClasses.textSecondary} max-w-2xl mx-auto mt-2`}>{t('dashboard.toolkitDesc')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard
            icon={Users}
            title="Guardians"
            description="Connect with your trusted guardians and share real-time location updates"
            colorClass="bg-rose-500"
            onClick={() => navigate('/guardian')}
          />
          <FeatureCard
            icon={Clock9}
            title="Check-in & Auto-SOS"
            description="Set timers and trigger automatic SOS if check-in is missed"
            colorClass="bg-orange-500"
            onClick={() => navigate('/check-in')}
          />
          <FeatureCard
            icon={Shield}
            title="Safe Zone Alerts"
            description="Get notified when leaving predefined safe areas with geo-fencing"
            colorClass="bg-green-600"
            onClick={() => navigate('/safe-zones')}
          />
          <FeatureCard
            icon={WifiOff}
            title="Offline SOS"
            description="Send emergency SMS with GPS coordinates even without internet"
            colorClass="bg-indigo-600"
            onClick={() => navigate('/offline-sos')}
          />
          <FeatureCard
            icon={Camera}
            title="Incident Recording"
            description="Auto-record audio/video evidence when SOS is triggered"
            colorClass="bg-purple-600"
            onClick={() => navigate('/incident-recording')}
          />
          <FeatureCard
            icon={PhoneCall}
            title="Fake Call"
            description="Simulate incoming calls to escape uncomfortable situations"
            colorClass="bg-pink-600"
            onClick={() => navigate('/fake-call')}
          />
          <FeatureCard
            icon={Bot}
            title="AI Chat Bot"
            description="Get instant AI-powered safety assistance and emergency guidance"
            colorClass="bg-blue-600"
            onClick={() => navigate('/chat')}
          />
          <FeatureCard
            icon={Scale}
            title="Legal & Emotional Support"
            description="Get AI-powered legal guidance, know your rights, and access emotional support resources"
            colorClass="bg-yellow-500"
            onClick={() => navigate('/danger-zones')}
          />
          <FeatureCard
            icon={EyeOff}
            title="Disguise Mode"
            description="Hide safety features behind calculator or notes app interface"
            colorClass="bg-gray-600"
            onClick={() => navigate('/disguise')}
          />
          <FeatureCard
            icon={Mic}
            title="Voice Command SOS"
            description='Activate emergency features using voice commands like "Help Me"'
            colorClass="bg-teal-600"
            onClick={() => navigate('/voice')}
          />
        </div>

        {/* CTA */}
        <div className="mt-12 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 text-white p-10 text-center shadow-lg">
          <h3 className="text-2xl font-extrabold mb-2">Stay Safe, Stay Connected</h3>
          <p className="opacity-90 max-w-2xl mx-auto">Join thousands who trust SheGuard for their personal safety. All features are completely free and work offline when needed.</p>
          <button
            onClick={() => navigate('/sos')}
            className="mt-6 inline-flex items-center justify-center px-6 py-2.5 bg-white text-rose-600 rounded-full font-semibold shadow-sm hover:bg-rose-50"
          >
            Get Started Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;