import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import BookingDetailModal from '../components/BookingDetailModal';

const BookingHistory = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`/api/bookings/user/${user.userId}`);
      setBookings(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đặt vé này?')) {
      return;
    }

    try {
      await axios.delete(`/api/bookings/${bookingId}`);
      alert('Hủy đặt vé thành công!');
      fetchBookings(); // Refresh list
    } catch (error) {
      alert('Hủy đặt vé thất bại: ' + (error.response?.data?.message || error.message));
    }
  };

  const getProductName = (booking) => {
    if (booking.tour) return booking.tour.tourName;
    if (booking.hotel) return booking.hotel.hotelName;
    if (booking.combo) return booking.combo.comboName;
    return 'Không xác định';
  };

  const getProductType = (booking) => {
    if (booking.tourId) return { type: 'Tour', path: `/tour/${booking.tourId}` };
    if (booking.hotelId) return { type: 'Khách sạn', path: `/hotel/${booking.hotelId}` };
    if (booking.comboId) return { type: 'Combo', path: `/combo/${booking.comboId}` };
    return { type: 'Không xác định', path: '#' };
  };

  const getProductImage = (booking) => {
    // Check if images array exists and has items
    if (booking.tour?.images && Array.isArray(booking.tour.images) && booking.tour.images.length > 0) {
      const firstImage = booking.tour.images[0];
      return firstImage.imageUrl || firstImage;
    }
    if (booking.hotel?.images && Array.isArray(booking.hotel.images) && booking.hotel.images.length > 0) {
      const firstImage = booking.hotel.images[0];
      return firstImage.imageUrl || firstImage;
    }
    if (booking.combo?.images && Array.isArray(booking.combo.images) && booking.combo.images.length > 0) {
      const firstImage = booking.combo.images[0];
      return firstImage.imageUrl || firstImage;
    }
    return 'https://via.placeholder.com/400x300?text=No+Image';
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl">Đang tải...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-xl text-gray-600">Vui lòng đăng nhập để xem lịch sử đặt vé</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-center" style={{ color: '#FF3333' }}>Lịch sử đặt vé</h1>

      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <p className="text-xl text-gray-600 mb-4">Bạn chưa có đặt vé nào</p>
          <Link
            to="/"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700"
          >
            Khám phá Tour ngay
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {bookings.map((booking) => {
            const productType = getProductType(booking);
            return (
              <div
                key={booking.id || booking.bookingId}
                className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow"
              >
                <div className="md:flex">
                  <div className="md:w-1/3">
                    <img
                      src={getProductImage(booking)}
                      alt={getProductName(booking)}
                      className="w-full h-48 md:h-full object-cover"
                    />
                  </div>
                  <div className="md:w-2/3 p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded mb-2">
                          {productType.type}
                        </span>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">
                          {getProductName(booking)}
                        </h3>
                        {booking.guide && (
                          <p className="text-gray-600 mb-1">
                            Hướng dẫn viên: <span className="font-semibold">{booking.guide.guideName}</span>
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">
                          {new Intl.NumberFormat('vi-VN', {
                            style: 'currency',
                            currency: 'VND'
                          }).format(booking.total)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-500">Số người</p>
                        <p className="font-semibold">{booking.numberOfPeople} người</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Ngày đặt</p>
                        <p className="font-semibold">{formatDate(booking.bookingDate)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Ngày bắt đầu</p>
                        <p className="font-semibold">{formatDate(booking.checkInDate)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Ngày kết thúc</p>
                        <p className="font-semibold">{formatDate(booking.checkOutDate)}</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <button
                        onClick={() => {
                          setSelectedBooking(booking);
                          setIsModalOpen(true);
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                      >
                        Xem chi tiết
                      </button>
                      <button
                        onClick={() => handleCancelBooking(booking.id || booking.bookingId)}
                        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700"
                      >
                        Hủy đặt vé
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Detail Modal */}
      <BookingDetailModal
        booking={selectedBooking}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedBooking(null);
        }}
      />
    </div>
  );
};

export default BookingHistory;

