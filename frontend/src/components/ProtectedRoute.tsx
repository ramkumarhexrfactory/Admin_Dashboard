// src/components/ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';

interface Props {
  children: JSX.Element;
  requiredRole?: 'admin';
  role?: string;
}

export default function ProtectedRoute({ children, requiredRole }: Readonly<Props>): JSX.Element {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('role');
  const loginTime = Number(localStorage.getItem('loginTime'));

  // Check for token
  if (!token) return <Navigate to="/login" />;

  // Check token expiration (2 hours)
  if (loginTime && Date.now() - loginTime > 2 * 60 * 60 * 1000) {
    localStorage.clear();
    return <Navigate to="/login" />;
  }

  // Check role access
  if (requiredRole && userRole !== requiredRole) {
    return <Navigate to="/dashboard" />;
  }

  return <>{children}</>; // 
}
