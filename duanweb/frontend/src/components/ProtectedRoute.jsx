import { Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';

const ProtectedRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  const { openModal } = useAuthModal();

  useEffect(() => {
    if (!loading && !user) {
      openModal('login');
    }
  }, [loading, user, openModal]);

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Đang tải...</div>;
  }

  if (!user) {
    return <Navigate to="/" />;
  }

  if (!isAdmin) {
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;

