import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import AuthModal from './AuthModal';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { openModal } = useAuthModal();
  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <nav
        className={`text-gray-900 ${isAdminPage ? 'bg-transparent shadow-none' : 'shadow-lg'}`}
        style={isAdminPage ? undefined : { backgroundColor: '#C0C0C0' }}
      >
        <div className={isAdminPage ? 'px-4 py-3' : 'container mx-auto px-4 py-4'}>
          <div className="flex justify-between items-center">
            {!isAdminPage && (
              <Link to="/" className="flex items-center gap-3 text-2xl font-bold">
                <img
                  src="/images/logo.jpg"
                  alt="GoGoTravel logo"
                  className="h-10 w-10 rounded-full object-cover shadow-md border border-white/30"
                />
                <span className="text-blue-600 hover:text-blue-800 transition-colors duration-300 
                     ">GoGoTravel</span>
              </Link>
            )}
            <div className="flex items-center space-x-4">
              {/* Thanh user chỉ hiển thị ở trang không phải admin */}
              {!isAdminPage && (
                <>
                  {user ? (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsUserMenuOpen((prev) => !prev)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white shadow-sm border border-gray-200 transition"
                      >
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white">
                          {/* Icon người */}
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
                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => {
                                navigate('/admin');
                                setIsUserMenuOpen(false);
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              Quản trị
                            </button>
                          )}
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
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                          >
                            Cài đặt
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigate('/guides');
                              setIsUserMenuOpen(false);
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            Thông tin hướng dẫn viên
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
                  ) : (
                    <button
                      onClick={() => openModal('login')}
                      className="bg-blue-700 hover:bg-blue-800 px-4 py-2 rounded text-white"
                    >
                      Đăng nhập / Đăng ký
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
      <AuthModal />
    </>
  );
};

export default Navbar;

