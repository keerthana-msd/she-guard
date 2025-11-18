import { createContext, useContext, useEffect, useState } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ta', label: 'Tamil' },
  { code: 'hi', label: 'Hindi' },
  { code: 'te', label: 'Telugu' },
  { code: 'ml', label: 'Malayalam' }
];

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const translations = {
    en: {
      nav: {
        dashboard: 'Dashboard', guardians: 'Guardians', sos: 'SOS', voice: 'Voice', chat: 'AI Chat Bot', fakeCall: 'Fake Call', admin: 'Admin Panel', profile: 'Profile', settings: 'Settings', signOut: 'Sign Out',
      },
      settings: {
        title: 'Settings', subtitle: 'Customize your She-Guard experience', save: 'Save Settings', reset: 'Reset to Default',
        tabs: { privacy: 'Privacy', security: 'Security', notifications: 'Notifications', app: 'App Settings', emergency: 'Emergency', account: 'Account' },
        darkMode: 'Dark Mode', darkDesc: 'Use dark theme for better visibility in low light',
        language: 'Language', languageDesc: 'Choose your preferred language'
      },
      common: {
        welcome: 'Welcome Back', login: 'Sign In', register: 'Sign Up', email: 'Email Address', password: 'Password', name: 'Full Name', phone: 'Phone Number', address: 'Address', save: 'Save', cancel: 'Cancel', edit: 'Edit', delete: 'Delete', close: 'Close', loading: 'Loading...', error: 'Error', success: 'Success', confirm: 'Confirm', yes: 'Yes', no: 'No'
      },
      dashboard: {
        title: 'SheGuard', subtitle: 'Your Personal Safety Companion', emergencySOS: 'Emergency SOS', exploreFeatures: 'Explore Features', safetyToolkit: 'Complete Safety Toolkit', toolkitDesc: 'Access all essential safety features through intuitive symbols. Each tool is designed for quick access during emergencies.'
      },
      admin: {
        title: 'Admin Dashboard', subtitle: 'Monitor and manage all registered users, their activities, and emergency alerts.', totalUsers: 'Total Users', activeUsers: 'Active Users', emergencyAlerts: 'Emergency Alerts', systemHealth: 'System Health'
      }
    },
    kn: {
      nav: {
        dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್', guardians: 'ಗಾರ್ಡಿಯನ್ಸ್', sos: 'ಎಸ್ಒಎಸ್', voice: 'ಧ್ವನಿ', chat: 'AI ಚಾಟ್ ಬಾಟ್', fakeCall: 'ಫೇಕ್ ಕಾಲ್', admin: 'ನಿರ್ವಹಣಾ ಫಲಕ', profile: 'ಪ್ರೊಫೈಲ್', settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', signOut: 'ಸೈನ್ ಔಟ್',
      },
      settings: {
        title: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', subtitle: 'ನಿಮ್ಮ ಶೀ-ಗಾರ್ಡ್ ಅನುಭವವನ್ನು ಕಸ್ಟಮೈಸ್ ಮಾಡಿ', save: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಿ', reset: 'ಡೀಫಾಲ್ಟ್‌ಗೆ ಮರುಹೊಂದಿಸಿ',
        tabs: { privacy: 'ಗೌಪ್ಯತೆ', security: 'ಭದ್ರತೆ', notifications: 'ಅಧಿಸೂಚನೆಗಳು', app: 'ಆಪ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು', emergency: 'ತುರ್ತು', account: 'ಖಾತೆ' },
        darkMode: 'ಡಾರ್ಕ್ ಮೋಡ್', darkDesc: 'ಕಡಿಮೆ ಬೆಳಕಿನಲ್ಲಿ ಉತ್ತಮ ದೃಶ್ಯತೆಗೆ ಡಾರ್ಕ್ ಥೀಮ್ ಬಳಸಿ',
        language: 'ಭಾಷೆ', languageDesc: 'ನಿಮ್ಮ ಇಷ್ಟದ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ'
      }
    },
    ta: {
      nav: {
        dashboard: 'டாஷ்போர்டு', guardians: 'காப்பாளர்கள்', sos: 'எஸ்ஓஎஸ்', voice: 'குரல்', chat: 'AI அரட்டை பாட்', fakeCall: 'போலி அழைப்பு', admin: 'நிர்வாக பலகை', profile: 'சுயவிவரம்', settings: 'அமைப்புகள்', signOut: 'வெளியேறு',
      },
      settings: {
        title: 'அமைப்புகள்', subtitle: 'உங்கள் She-Guard அனுபவத்தை தனிப்பயனாக்கவும்', save: 'அமைப்புகளை சேமிக்கவும்', reset: 'இயல்புநிலைக்கு மாற்றவும்',
        tabs: { privacy: 'தனியுரிமை', security: 'பாதுகாப்பு', notifications: 'அறிவிப்புகள்', app: 'பயன்பாட்டு அமைப்புகள்', emergency: 'அவசரம்', account: 'கணக்கு' },
        darkMode: 'டார்க் மோடு', darkDesc: 'குறைந்த வெளிச்சத்தில் சிறந்த காட்சிக்காக டார்க் தீமை பயன்படுத்தவும்',
        language: 'மொழி', languageDesc: 'உங்கள் விருப்பமான மொழியைத் தேர்ந்தெடுக்கவும்'
      }
    },
    hi: {
      nav: {
        dashboard: 'डैशबोर्ड', guardians: 'गार्जियन', sos: 'एसओएस', voice: 'वॉयस', chat: 'AI चैट बॉट', fakeCall: 'फेक कॉल', admin: 'एडमिन पैनल', profile: 'प्रोफ़ाइल', settings: 'सेटिंग्स', signOut: 'साइन आउट',
      },
      settings: {
        title: 'सेटिंग्स', subtitle: 'अपने She-Guard अनुभव को अनुकूलित करें', save: 'सेटिंग्स सहेजें', reset: 'डिफ़ॉल्ट पर रीसेट करें',
        tabs: { privacy: 'गोपनीयता', security: 'सुरक्षा', notifications: 'सूचनाएं', app: 'ऐप सेटिंग्स', emergency: 'आपातकाल', account: 'खाता' },
        darkMode: 'डार्क मोड', darkDesc: 'कम रोशनी में बेहतर दृश्यता के लिए डार्क थीम का उपयोग करें',
        language: 'भाषा', languageDesc: 'अपनी पसंदीदा भाषा चुनें'
      }
    },
    te: {
      nav: {
        dashboard: 'డాష్‌బోర్డ్', guardians: 'గార్డియన్స్', sos: 'ఎస్ఓఎస్', voice: 'వాయిస్', chat: 'AI చాట్ బాట్', fakeCall: 'నకిలీ కాల్', admin: 'అడ్మిన్ ప్యానెల్', profile: 'ప్రొఫైల్', settings: 'సెట్టింగ్‌లు', signOut: 'సైన్ అవుట్',
      },
      settings: {
        title: 'సెట్టింగ్‌లు', subtitle: 'మీ She-Guard అనుభవాన్ని అనుకూలీకరించండి', save: 'సెట్టింగ్‌లను సేవ్ చేయండి', reset: 'డిఫాల్ట్‌కు రీసెట్ చేయండి',
        tabs: { privacy: 'గోప్యత', security: 'భద్రత', notifications: 'నోటిఫికేషన్లు', app: 'యాప్ సెట్టింగ్‌లు', emergency: 'అత్యవసర', account: 'ఖాతా' },
        darkMode: 'డార్క్ మోడ్', darkDesc: 'తక్కువ వెలుతురులో మెరుగైన కనబడటానికి డార్క్ థీమ్ ఉపయోగించండి',
        language: 'భాష', languageDesc: 'మీ ఇష్టమైన భాషను ఎంచుకోండి'
      }
    },
    ml: {
      nav: {
        dashboard: 'ഡാഷ്ബോർഡ്', guardians: 'ഗാർഡിയൻസ്', sos: 'എസ്ഒഎസ്', voice: 'വോയ്സ്', chat: 'AI ചാറ്റ് ബോട്ട്', fakeCall: 'നകലി കോൾ', admin: 'അഡ്മിൻ പാനൽ', profile: 'പ്രൊഫൈൽ', settings: 'സെറ്റിംഗ്സ്', signOut: 'സൈൻ ഔട്ട്',
      },
      settings: {
        title: 'സെറ്റിംഗ്സ്', subtitle: 'നിങ്ങളുടെ She-Guard അനുഭവം ഇഷ്ടാനുസരണം മാറ്റുക', save: 'സെറ്റിംഗ്സ് സംരക്ഷിക്കുക', reset: 'ഡീഫോൾട്ടിലേക്ക് റീസെറ്റ് ചെയ്യുക',
        tabs: { privacy: 'സ്വകാര്യത', security: 'സുരക്ഷ', notifications: 'അറിയിപ്പുകൾ', app: 'ആപ്പ് സെറ്റിംഗ്സ്', emergency: 'ആപത്', account: 'അക്കൗണ്ട്' },
        darkMode: 'ഡാർക്ക് മോഡ്', darkDesc: 'കുറഞ്ഞ വെളിച്ചത്തിൽ മികച്ച ദൃശ്യമാക്കാൻ ഡാർക്ക് തീം ഉപയോഗിക്കുക',
        language: 'ഭാഷ', languageDesc: 'നിങ്ങളുടെ ഇഷ്ടമുള്ള ഭാഷ തിരഞ്ഞെടുക്കുക'
      }
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('she-guard-language');
    if (saved) setLanguage(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem('she-guard-language', language);
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const value = {
    language,
    setLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
    t: (path) => {
      const parts = path.split('.');
      let node = translations[language] || translations.en;
      for (const p of parts) {
        node = node?.[p];
      }
      return node || path;
    }
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export default LanguageContext;


