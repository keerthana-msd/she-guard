import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/Authcontext';
import { SocketProvider } from './context/SocketContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import Navbar from './components/Layout/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Guardian from './pages/Guardian';
import SOSPage from './pages/SOSPage';
import VoicePage from './pages/VoicePage';
import ChatPage from './pages/ChatPage';
import FakeCallPage from './pages/FakeCallPage';
import CheckInPage from './pages/CheckInPage';
import SafeZonesPage from './pages/SafeZonesPage';
import OfflineSOSPage from './pages/OfflineSOSPage';
import IncidentRecordingPage from './pages/IncidentRecordingPage';
import LegalSupportPage from './pages/LegalSupportPage';
import DangerZonesPage from './pages/DangerZonesPage';
import DisguiseModePage from './pages/DisguiseModePage';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import AdminProfile from './pages/Admin/AdminProfile';
import AdminSettings from './pages/Admin/AdminSettings';
import Settings from './pages/Settings';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import './index.css';

const AppContent = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();
  
  return (
    <Router>
      <div className={`min-h-screen ${themeClasses.background}`}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <Dashboard />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/guardian" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <Guardian />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/check-in" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <CheckInPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/safe-zones" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <SafeZonesPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/offline-sos" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <OfflineSOSPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/incident-recording" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <IncidentRecordingPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/danger-zones" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <DangerZonesPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/legal-support" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <LegalSupportPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/disguise" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <DisguiseModePage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/sos" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <SOSPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/voice" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <VoicePage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/chat" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <ChatPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/fake-call" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <FakeCallPage />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <Profile />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/admin" element={
                  <ProtectedRoute adminOnly>
                    <Admin />
                  </ProtectedRoute>
                } />
                <Route path="/admin/profile" element={
                  <ProtectedRoute adminOnly>
                    <AdminProfile />
                  </ProtectedRoute>
                } />
                <Route path="/admin/settings" element={
                  <ProtectedRoute adminOnly>
                    <AdminSettings />
                  </ProtectedRoute>
                } />
                <Route path="/settings" element={
                  <ProtectedRoute>
                    <div className="flex flex-col min-h-screen">
                      <Navbar />
                      <main className="flex-1">
                        <Settings />
                      </main>
                    </div>
                  </ProtectedRoute>
                } />
              </Routes>
      </div>
    </Router>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <SocketProvider>
            <AppContent />
          </SocketProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;