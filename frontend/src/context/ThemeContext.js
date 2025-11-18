import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [primaryColor, setPrimaryColor] = useState('#6B3FA0');
  const [secondaryColor, setSecondaryColor] = useState('#CEB2E5');
  const [fontSize, setFontSize] = useState('medium');
  const [animations, setAnimations] = useState(true);

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('she-guard-theme');
    const savedPrimaryColor = localStorage.getItem('she-guard-primary-color');
    const savedSecondaryColor = localStorage.getItem('she-guard-secondary-color');
    const savedFontSize = localStorage.getItem('she-guard-font-size');
    const savedAnimations = localStorage.getItem('she-guard-animations');

    if (savedTheme) setTheme(savedTheme);
    if (savedPrimaryColor) setPrimaryColor(savedPrimaryColor);
    if (savedSecondaryColor) setSecondaryColor(savedSecondaryColor);
    if (savedFontSize) setFontSize(savedFontSize);
    if (savedAnimations !== null) setAnimations(JSON.parse(savedAnimations));
  }, []);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Set CSS custom properties for colors
    root.style.setProperty('--primary-color', primaryColor);
    root.style.setProperty('--secondary-color', secondaryColor);
    
    // Set font size class
    root.classList.remove('text-sm', 'text-base', 'text-lg');
    if (fontSize === 'small') root.classList.add('text-sm');
    else if (fontSize === 'large') root.classList.add('text-lg');
    else root.classList.add('text-base');

    // Store in localStorage
    localStorage.setItem('she-guard-theme', theme);
    localStorage.setItem('she-guard-primary-color', primaryColor);
    localStorage.setItem('she-guard-secondary-color', secondaryColor);
    localStorage.setItem('she-guard-font-size', fontSize);
    localStorage.setItem('she-guard-animations', JSON.stringify(animations));
  }, [theme, primaryColor, secondaryColor, fontSize, animations]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const updateColors = (primary, secondary) => {
    setPrimaryColor(primary);
    setSecondaryColor(secondary);
  };

  const updateFontSize = (size) => {
    setFontSize(size);
  };

  const toggleAnimations = () => {
    setAnimations(prev => !prev);
  };

  const resetTheme = () => {
    setTheme('light');
    setPrimaryColor('#6B3FA0');
    setSecondaryColor('#CEB2E5');
    setFontSize('medium');
    setAnimations(true);
  };

  const getThemeClasses = () => {
    return {
      background: theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-gray-800'
        : 'bg-gradient-to-br from-purple-50 via-white to-pink-50',
      card: theme === 'dark'
        ? 'bg-gray-800/80 border-gray-700'
        : 'bg-white/80 border-gray-200',
      text: theme === 'dark'
        ? 'text-white'
        : 'text-gray-800',
      textSecondary: theme === 'dark'
        ? 'text-gray-300'
        : 'text-gray-600'
    };
  };

  const value = {
    theme,
    primaryColor,
    secondaryColor,
    fontSize,
    animations,
    toggleTheme,
    updateColors,
    updateFontSize,
    toggleAnimations,
    resetTheme,
    getThemeClasses
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;