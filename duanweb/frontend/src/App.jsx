import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AuthModalProvider } from './context/AuthModalContext';
import { SocketProvider } from './context/SocketContext';
import Navbar from './components/Navbar';
import ChatWidget from './components/ChatWidget';
import Footer from './components/Footer';
import VerticalCarousel from './components/VerticalCarousel';
import Home from './pages/Home';
import TourDetail from './pages/TourDetail';
import HotelDetail from './pages/HotelDetail';
import ComboDetail from './pages/ComboDetail';
import BookingHistory from './pages/BookingHistory';
import UserProfile from './pages/UserProfile';
import GuideList from './pages/GuideList';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function AppContent() {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');
  const isProfilePage = location.pathname === '/profile';
  const isGuidesPage = location.pathname === '/guides';
  const isBookingsPage = location.pathname === '/bookings';
  
  // Ẩn carousel ở trang admin, profile, guides và bookings
  const shouldHideCarousel = isAdminPage || isProfilePage || isGuidesPage || isBookingsPage;
  // Ẩn footer ở trang admin
  const shouldHideFooter = isAdminPage;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tour/:id" element={<TourDetail />} />
        <Route path="/hotel/:id" element={<HotelDetail />} />
        <Route path="/combo/:id" element={<ComboDetail />} />
        <Route path="/profile" element={<UserProfile />} />
        <Route path="/bookings" element={<BookingHistory />} />
        <Route path="/guides" element={<GuideList />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      {!shouldHideCarousel && <VerticalCarousel />}
      {!shouldHideFooter && <Footer />}
      <ChatWidget />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AuthModalProvider>
          <Router>
            <AppContent />
          </Router>
        </AuthModalProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;

