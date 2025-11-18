import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/Authcontext';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, user } = useAuth();

  console.log('ProtectedRoute - isAuthenticated:', isAuthenticated, 'user:', user, 'adminOnly:', adminOnly);

  if (!isAuthenticated) {
    console.log('Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user?.role !== 'admin') {
    console.log('Admin required but user role is:', user?.role, 'redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  console.log('Access granted');
  return children;
};

export default ProtectedRoute;