import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TourManagement from '../components/admin/TourManagement';
import HotelManagement from '../components/admin/HotelManagement';
import ComboManagement from '../components/admin/ComboManagement';
import GuideManagement from '../components/admin/GuideManagement';
import RegionManagement from '../components/admin/RegionManagement';
import FeedbackManagement from '../components/admin/FeedbackManagement';
import AdminChat from '../components/admin/AdminChat';
import UserManagement from '../components/admin/UserManagement';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('tours');
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    {
      id: 'tours',
      name: 'Quản lý Tour',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7h18M5 11h14M7 15h10M9 19h6" />
        </svg>
      )
    },
    {
      id: 'hotels',
      name: 'Quản lý Khách sạn',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 21V5a1 1 0 011-1h6l3 3h5a1 1 0 011 1v13H4z" />
        </svg>
      )
    },
    {
      id: 'combos',
      name: 'Quản lý Combo',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h8m-8 6h16" />
        </svg>
      )
    },
    {
      id: 'guides',
      name: 'Quản lý Hướng dẫn viên',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 20a8 8 0 1116 0H4z" />
        </svg>
      )
    },
    {
      id: 'regions',
      name: 'Quản lý Khu vực',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 11l7-7 4 4 7-7v18H3z" />
        </svg>
      )
    },
    {
      id: 'feedback',
      name: 'Tổng hợp Bình luận',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h6m-7 8l-3 3V5a2 2 0 012-2h14a2 2 0 012 2v13H7z" />
        </svg>
      )
    },
    {
      id: 'chat',
      name: 'Quản lý Chat',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      id: 'users',
      name: 'Quản lý Người dùng',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5V9H2v11h5m5-3a3 3 0 100-6 3 3 0 000 6z" />
        </svg>
      )
    }
  ];

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#C4FAF8' }}>
      {/* Sidebar dính sát bên trái và sát mép trên */}
      <aside className="w-20 md:w-64 bg-gradient-to-b from-purple-600 to-blue-500 text-white shadow-xl flex flex-col items-center md:items-stretch py-4 rounded-none md:rounded-r-2xl">
        {/* Logo có thể click để quay về trang chủ */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="hidden md:flex items-center gap-3 px-4 mb-6 focus:outline-none group"
        >
          <img
            src="/images/logo.jpg"
            alt="GoGoTravel logo"
            className="h-10 w-10 rounded-full object-cover border border-white/40 shadow-sm group-hover:scale-105 transition"
          />
          <div className="text-left">
            <p className="text-sm text-purple-100">Trang quản trị</p>
            <p className="text-base font-semibold leading-tight">GoGoTravel Admin</p>
          </div>
        </button>

        <nav className="flex-1 w-full flex flex-col items-center md:items-stretch gap-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`group flex items-center w-12 md:w-full rounded-xl px-3 py-3 md:py-2.5 transition ${
                activeTab === item.id
                  ? 'bg-white text-purple-600 shadow-md'
                  : 'text-purple-100 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center justify-center md:justify-start md:mr-3">
                {item.icon}
              </span>
              <span className="hidden md:inline text-sm font-medium">{item.name}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main content chiếm phần còn lại */}
      <main className="flex-1 rounded-none md:rounded-l-2xl shadow-xl p-6 md:p-8 mt-0 md:mt-4 mr-0 md:mr-4" style={{ backgroundColor: '#C4FAF8' }}>
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-center mb-4" style={{ color: '#FF3333' }}>BẢNG ĐIỀU KHIỂN TRANG WEB</h2>
          
          {/* Thanh user đặt ở góc phải trong giao diện admin */}
          {user && (
            <div className="flex justify-end">
              <div className="relative">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 shadow-sm border border-gray-200 transition"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12 2a5 5 0 0 0-5 5v.5a5 5 0 1 0 10 0V7a5 5 0 0 0-5-5Zm-8 17.25C4 16.35 7.134 14 12 14s8 2.35 8 5.25V21a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1.75Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </span>
                <span className="hidden sm:inline text-sm font-medium text-gray-800">
                  {user.username}
                </span>
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-lg ring-1 ring-black/5 py-2 z-20">
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/profile');
                      setIsUserMenuOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Thông tin cá nhân
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigate('/bookings');
                      setIsUserMenuOpen(false);
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    Lịch sử đặt vé
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      handleLogout();
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
              </div>
            </div>
          )}
        </div>

        <div>
          {activeTab === 'tours' && <TourManagement />}
          {activeTab === 'hotels' && <HotelManagement />}
          {activeTab === 'combos' && <ComboManagement />}
          {activeTab === 'guides' && <GuideManagement />}
          {activeTab === 'regions' && <RegionManagement />}
          {activeTab === 'feedback' && <FeedbackManagement />}
          {activeTab === 'chat' && <AdminChat />}
          {activeTab === 'users' && <UserManagement />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;

