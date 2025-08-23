import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import UserDashboard from './pages/UserDashboard';
import HomePage from './pages/HomePage';
import ProtectedRoute from './components/ProtectedRoute';
// import UnauthorizedPage from './pages/UnauthorizedPage/UnauthorizedPage'; 

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        {/* Unauthorized route
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Catch-all 404 (optional) */}
        {/* <Route path="*" element={<UnauthorizedPage />} /> */} 
      </Routes>
    </BrowserRouter>
  );
}
