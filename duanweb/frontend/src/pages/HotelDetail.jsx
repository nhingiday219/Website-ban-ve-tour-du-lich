import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import StarRating from '../components/StarRating';
import CommentSection from '../components/CommentSection';

const HotelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openModal } = useAuthModal();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    numberOfPeople: 1,
    checkInDate: '',
    checkOutDate: ''
  });
  const [selectedRoomTypeIndex, setSelectedRoomTypeIndex] = useState(0);

  useEffect(() => {
    fetchHotel();
  }, [id]);

  const fetchHotel = async () => {
    try {
      const response = await axios.get(`/api/hotels/${id}`);
      setHotel(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching hotel:', error);
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      openModal('login');
      return;
    }

    const checkIn = new Date(bookingData.checkInDate);
    const checkOut = new Date(bookingData.checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

    const roomTypes = hotel.roomTypes || [];
    const selectedRoomType =
      roomTypes.length > 0 ? roomTypes[selectedRoomTypeIndex] : null;
    const pricePerNight = selectedRoomType ? Number(selectedRoomType.price || 0) : hotel.hotelPrice;

    try {
      await axios.post('/api/bookings', {
        userId: user.userId,
        hotelId: id,
        numberOfPeople: bookingData.numberOfPeople,
        checkInDate: bookingData.checkInDate,
        checkOutDate: bookingData.checkOutDate,
        total: pricePerNight * nights * bookingData.numberOfPeople,
        roomType: selectedRoomType
      });
      if (window.confirm('Đặt khách sạn thành công! Bạn có muốn xem lịch sử đặt vé không?')) {
        navigate('/bookings');
      }
    } catch (error) {
      alert('Đặt khách sạn thất bại: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Đang tải...</div>;
  }

  if (!hotel) {
    return <div className="text-center py-12">Không tìm thấy khách sạn</div>;
  }

  const checkIn = bookingData.checkInDate ? new Date(bookingData.checkInDate) : null;
  const checkOut = bookingData.checkOutDate ? new Date(bookingData.checkOutDate) : null;
  const nights = checkIn && checkOut ? Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24)) : 0;

  const roomTypes = hotel.roomTypes || [];
  const selectedRoomType =
    roomTypes.length > 0 ? roomTypes[selectedRoomTypeIndex] : null;
  const pricePerNight = selectedRoomType ? Number(selectedRoomType.price || 0) : hotel.hotelPrice;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h1 className="text-4xl font-bold mb-4">{hotel.hotelName}</h1>
          <div className="mb-4">
            <span className="text-gray-600">📍 {hotel.location}</span>
          </div>

          {hotel.images && hotel.images.length > 0 && (
            <div className="mb-6">
              {hotel.images.length === 1 ? (
                <div className="overflow-hidden rounded-lg" style={{ maxHeight: '400px' }}>
                  <img
                    src={hotel.images[0].imageUrl}
                    alt={hotel.hotelName}
                    className="w-full h-full object-cover"
                    style={{ maxHeight: '400px', width: '100%', height: 'auto', display: 'block' }}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2" style={{ maxHeight: '400px', height: '400px', overflow: 'hidden' }}>
                  {/* Left column - small images */}
                  <div className="col-span-1 grid grid-rows-4 gap-2 h-full" style={{ maxHeight: '400px' }}>
                    {hotel.images.slice(1, 5).map((image, index) => (
                      <div key={index} className="overflow-hidden rounded-lg h-full" style={{ maxHeight: '100%' }}>
                        <img
                          src={image.imageUrl}
                          alt={`${hotel.hotelName} ${index + 2}`}
                          className="w-full h-full object-cover"
                          style={{ maxWidth: '100%', maxHeight: '100%', width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    ))}
                    {hotel.images.length > 5 && (
                      <div className="relative rounded-lg overflow-hidden bg-gray-200 h-full" style={{ maxHeight: '100%' }}>
                        <img
                          src={hotel.images[4].imageUrl}
                          alt={`${hotel.hotelName} 5`}
                          className="w-full h-full object-cover opacity-60"
                          style={{ maxWidth: '100%', maxHeight: '100%', width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <span className="text-white font-bold text-lg">
                            +{hotel.images.length - 5}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Right column - large main image */}
                  <div className="col-span-3 overflow-hidden rounded-lg h-full" style={{ maxHeight: '400px' }}>
                    <img
                      src={hotel.images[0].imageUrl}
                      alt={hotel.hotelName}
                      className="w-full h-full object-cover"
                      style={{ maxWidth: '100%', maxHeight: '100%', width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mb-6 bg-blue-50 border border-blue-100 rounded-xl p-4 md:p-6">
            <h2 className="text-xl md:text-2xl font-semibold mb-2 text-blue-900">
              Mô tả
            </h2>
            <p className="text-sm md:text-base text-blue-900/90 whitespace-pre-line">
              {hotel.description}
            </p>
          </div>

          {hotel.amenities && (
            <div className="mb-6 bg-blue-50 border border-blue-100 rounded-xl p-4 md:p-6">
              <h2 className="text-xl md:text-2xl font-semibold mb-2 text-blue-900">
                Tiện ích
              </h2>
              <p className="text-sm md:text-base text-blue-900/90 whitespace-pre-line">
                {hotel.amenities}
              </p>
            </div>
          )}

          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-4">Đánh giá và Bình luận</h2>
            <CommentSection
              productId={id}
              productType="hotel"
              feedbacks={hotel.feedbacks || []}
              onFeedbackAdded={fetchHotel}
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
            <div className="mb-4 space-y-3">
              {roomTypes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Chọn loại phòng
                  </label>
                  <select
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    value={selectedRoomTypeIndex}
                    onChange={(e) => setSelectedRoomTypeIndex(parseInt(e.target.value, 10))}
                  >
                    {roomTypes.map((room, index) => (
                      <option key={index} value={index}>
                        {room.name} —{' '}
                        {new Intl.NumberFormat('vi-VN', {
                          style: 'currency',
                          currency: 'VND'
                        }).format(room.price || 0)}
                        /đêm
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <span className="text-3xl font-bold text-blue-600">
                  {new Intl.NumberFormat('vi-VN', {
                    style: 'currency',
                    currency: 'VND'
                  }).format(pricePerNight)}
                </span>
                <span className="text-gray-600 ml-2">/ đêm</span>
                {selectedRoomType && (
                  <p className="text-sm text-gray-500 mt-1">
                    {selectedRoomType.description}
                  </p>
                )}
              </div>
            </div>

            {hotel.averageRating > 0 && (
              <div className="mb-4 flex items-center">
                <StarRating rating={hotel.averageRating} readonly />
                <span className="ml-2 text-gray-600">
                  {hotel.averageRating.toFixed(1)} ({hotel.feedbacks?.length || 0} đánh giá)
                </span>
              </div>
            )}

            {user ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Số người
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    value={bookingData.numberOfPeople}
                    onChange={(e) =>
                      setBookingData({
                        ...bookingData,
                        numberOfPeople: parseInt(e.target.value)
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngày nhận phòng
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    value={bookingData.checkInDate}
                    onChange={(e) =>
                      setBookingData({ ...bookingData, checkInDate: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ngày trả phòng
                  </label>
                  <input
                    type="date"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md"
                    value={bookingData.checkOutDate}
                    onChange={(e) =>
                      setBookingData({ ...bookingData, checkOutDate: e.target.value })
                    }
                  />
                </div>
                <div className="pt-4 border-t">
                  {nights > 0 && (
                    <div className="mb-2 text-sm text-gray-600">
                      {nights} đêm × {bookingData.numberOfPeople} người
                    </div>
                  )}
                  <div className="flex justify-between mb-4">
                    <span className="font-semibold">Tổng cộng:</span>
                    <span className="text-xl font-bold text-blue-600">
                      {new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND'
                      }).format(pricePerNight * nights * bookingData.numberOfPeople || 0)}
                    </span>
                  </div>
                  <button
                    onClick={handleBooking}
                    className="w-full bg-blue-600 text-white py-3 rounded-md font-semibold hover:bg-blue-700"
                  >
                    Đặt Phòng
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-gray-600 mb-4">Vui lòng đăng nhập để đặt phòng</p>
                <button
                  onClick={() => openModal('login')}
                  className="w-full bg-blue-600 text-white py-3 rounded-md font-semibold hover:bg-blue-700"
                >
                  Đăng nhập
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetail;

