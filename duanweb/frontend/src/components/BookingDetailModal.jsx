import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const BookingDetailModal = ({ booking, isOpen, onClose }) => {
  if (!isOpen || !booking) return null;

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

  const formatDateTime = (date) => {
    if (!date) return 'N/A';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const productType = getProductType(booking);

  
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Chi tiết đơn hàng</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-3xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Product Info */}
          <div className="mb-6">
            <div className="flex items-center gap-4 mb-4">
              <img
                src={getProductImage(booking)}
                alt={getProductName(booking)}
                className="w-32 h-32 object-cover rounded-lg"
              />
              <div>
                <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded mb-2">
                  {productType.type}
                </span>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {getProductName(booking)}
                </h3>
                {booking.guide && (
                  <p className="text-gray-600">
                    Hướng dẫn viên: <span className="font-semibold">{booking.guide.guideName}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Booking Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-3">Thông tin đặt vé</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Mã đơn hàng:</span>
                  <span className="font-semibold">#{booking.id || booking.bookingId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Ngày đặt:</span>
                  <span className="font-semibold">{formatDateTime(booking.bookingDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Số người:</span>
                  <span className="font-semibold">{booking.numberOfPeople} người</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tổng tiền:</span>
                  <span className="font-semibold text-blue-600 text-lg">
                    {new Intl.NumberFormat('vi-VN', {
                      style: 'currency',
                      currency: 'VND'
                    }).format(booking.total)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-700 mb-3">Thông tin chuyến đi</h4>
              <div className="space-y-2">
                <div>
                  <span className="text-gray-600">Ngày bắt đầu:</span>
                  <p className="font-semibold">{formatDate(booking.checkInDate)}</p>
                </div>
                <div>
                  <span className="text-gray-600">Ngày kết thúc:</span>
                  <p className="font-semibold">{formatDate(booking.checkOutDate)}</p>
                </div>
                {booking.tour && booking.tour.duration && (
                  <div>
                    <span className="text-gray-600">Thời lượng:</span>
                    <p className="font-semibold">{booking.tour.duration}</p>
                  </div>
                )}
                {booking.tour && booking.tour.location && (
                  <div>
                    <span className="text-gray-600">Địa điểm:</span>
                    <p className="font-semibold">{booking.tour.location}</p>
                  </div>
                )}
                {booking.hotel && booking.hotel.location && (
                  <div>
                    <span className="text-gray-600">Địa điểm:</span>
                    <p className="font-semibold">{booking.hotel.location}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Additional Info */}
          {(booking.tour?.description || booking.hotel?.description || booking.combo?.description) && (
            <div className="mb-6">
              <h4 className="font-semibold text-gray-700 mb-2">Mô tả</h4>
              <p className="text-gray-600">
                {booking.tour?.description || booking.hotel?.description || booking.combo?.description}
              </p>
            </div>
          )}

          {booking.tour?.included && (
            <div className="mb-6">
              <h4 className="font-semibold text-gray-700 mb-2">Bao gồm</h4>
              <p className="text-gray-600">{booking.tour.included}</p>
            </div>
          )}

          {booking.hotel?.amenities && (
            <div className="mb-6">
              <h4 className="font-semibold text-gray-700 mb-2">Tiện ích</h4>
              <p className="text-gray-600">{booking.hotel.amenities}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t">
            <Link
              to={productType.path}
              className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 text-center font-semibold"
            >
              Xem sản phẩm
            </Link>
            <button
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 rounded-md hover:bg-gray-50 font-semibold"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailModal;

