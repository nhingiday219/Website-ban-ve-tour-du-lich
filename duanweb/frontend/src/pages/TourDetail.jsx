import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useAuthModal } from '../context/AuthModalContext';
import StarRating from '../components/StarRating';
import CommentSection from '../components/CommentSection';
import DepartureCalendar from '../components/DepartureCalendar';

const TourDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { openModal } = useAuthModal();
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingData, setBookingData] = useState({
    numberOfPeople: 1,
    checkInDate: '',
    checkOutDate: ''
  });
  const [selectedPrice, setSelectedPrice] = useState(null);

  useEffect(() => {
    fetchTour();
  }, [id]);

  const fetchTour = async () => {
    try {
      const response = await axios.get(`/api/tours/${id}`);
      setTour(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tour:', error);
      setLoading(false);
    }
  };

  const hasDepartureDates = Array.isArray(tour?.departureDates) && tour.departureDates.length > 0;

  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDepartureSelect = (dateKey, price) => {
    setBookingData((prev) => ({
      ...prev,
      checkInDate: dateKey,
      checkOutDate: dateKey
    }));
    if (price !== null && price !== undefined) {
      setSelectedPrice(price);
    } else {
      setSelectedPrice(null);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      openModal('login');
      return;
    }

    if (hasDepartureDates && !bookingData.checkInDate) {
      alert('Vui lòng chọn ngày khởi hành trước khi đặt tour.');
      return;
    }

    const unitPrice = selectedPrice ?? tour.tourPrice;

    try {
      await axios.post('/api/bookings', {
        userId: user.userId,
        tourId: id,
        guideId: tour.guideId,
        numberOfPeople: bookingData.numberOfPeople,
        checkInDate: bookingData.checkInDate,
        checkOutDate: bookingData.checkOutDate,
        total: unitPrice * bookingData.numberOfPeople
      });
      if (window.confirm('Đặt tour thành công! Bạn có muốn xem lịch sử đặt vé không?')) {
        navigate('/bookings');
      }
    } catch (error) {
      alert('Đặt tour thất bại: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Đang tải...</div>;
  }

  if (!tour) {
    return <div className="text-center py-12">Không tìm thấy tour</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h1 className="text-4xl font-bold mb-4">{tour.tourName}</h1>
          <div className="mb-4">
            <span className="text-gray-600">📍 {tour.location}</span>
            {tour.duration && <span className="ml-4 text-gray-600">⏱️ {tour.duration}</span>}
          </div>

          {tour.images && tour.images.length > 0 && (
            <div className="mb-6">
              {tour.images.length === 1 ? (
                <div className="overflow-hidden rounded-lg" style={{ maxHeight: '400px' }}>
                  <img
                    src={tour.images[0].imageUrl}
                    alt={tour.tourName}
                    className="w-full h-full object-cover"
                    style={{ maxHeight: '400px', width: '100%', height: 'auto', display: 'block' }}
                  />
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2" style={{ maxHeight: '400px', height: '400px', overflow: 'hidden' }}>
                  {/* Left column - small images */}
                  <div className="col-span-1 grid grid-rows-4 gap-2 h-full" style={{ maxHeight: '400px' }}>
                    {tour.images.slice(1, 5).map((image, index) => (
                      <div key={index} className="overflow-hidden rounded-lg h-full" style={{ maxHeight: '100%' }}>
                        <img
                          src={image.imageUrl}
                          alt={`${tour.tourName} ${index + 2}`}
                          className="w-full h-full object-cover"
                          style={{ maxWidth: '100%', maxHeight: '100%', width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    ))}
                    {tour.images.length > 5 && (
                      <div className="relative rounded-lg overflow-hidden bg-gray-200 h-full" style={{ maxHeight: '100%' }}>
                        <img
                          src={tour.images[4].imageUrl}
                          alt={`${tour.tourName} 5`}
                          className="w-full h-full object-cover opacity-60"
                          style={{ maxWidth: '100%', maxHeight: '100%', width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                          <span className="text-white font-bold text-lg">
                            +{tour.images.length - 5}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Right column - large main image */}
                  <div className="col-span-3 overflow-hidden rounded-lg h-full" style={{ maxHeight: '400px' }}>
                    <img
                      src={tour.images[0].imageUrl}
                      alt={tour.tourName}
                      className="w-full h-full object-cover"
                      style={{ maxWidth: '100%', maxHeight: '100%', width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {hasDepartureDates && tour.departureDates && (
            <div className="mb-6">
              <DepartureCalendar
                dates={tour.departureDates}
                selectedDate={bookingData.checkInDate}
                onSelectDate={handleDepartureSelect}
              />
            </div>
          )}

          <div className="mb-6 bg-blue-50 border border-blue-100 rounded-xl p-4 md:p-6">
            <h2 className="text-xl md:text-2xl font-semibold mb-2 text-blue-900">
              Mô tả chương trình
            </h2>
            <p className="text-sm md:text-base text-blue-900/90 whitespace-pre-line">
              {tour.description}
            </p>
          </div>

          {tour.itinerary && tour.itinerary.length > 0 ? (
            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4 text-center">Lịch trình chi tiết</h2>

              {tour.itinerary && tour.itinerary.length > 0 && (
                <div className="space-y-3">
                  {tour.itinerary.map((item, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-xl border border-gray-200 shadow-sm px-4 py-3 md:px-6 md:py-4"
                    >
                      <div className="flex flex-col gap-2">
                        <div>
                          <p className="font-semibold text-gray-900">
                            {item.dayTitle || `Ngày ${index + 1}`}
                          </p>
                          <div className="h-px bg-gray-200 mt-1" />
                        </div>
                        {item.description && (
                          <p className="text-gray-700 text-sm">
                            {item.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-4">Đánh giá và Bình luận</h2>
            <CommentSection
              productId={id}
              productType="tour"
              feedbacks={tour.feedbacks || []}
              onFeedbackAdded={fetchTour}
            />
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-lg p-6 sticky top-4">
            <div className="mb-4">
              <span className="text-3xl font-bold text-blue-600">
                {new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND'
                }).format(selectedPrice ?? tour.tourPrice)}
              </span>
              <span className="text-gray-600 ml-2">/ người</span>
            </div>

            {tour.averageRating > 0 && (
              <div className="mb-4 flex items-center">
                <StarRating rating={tour.averageRating} readonly />
                <span className="ml-2 text-gray-600">
                  {tour.averageRating.toFixed(1)} ({tour.feedbacks?.length || 0} đánh giá)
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
                {hasDepartureDates ? (
                  <div className="md:col-span-2 bg-blue-50 rounded-md p-3">
                    <p className="text-sm text-gray-600 mb-1">Ngày khởi hành đã chọn:</p>
                    <p className="text-lg font-semibold">
                      {bookingData.checkInDate
                        ? formatDateDisplay(bookingData.checkInDate)
                        : 'Chưa chọn'}
                    </p>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ngày khởi hành
                      </label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md"
                        value={bookingData.checkInDate}
                        onChange={(e) => {
                          setBookingData({ ...bookingData, checkInDate: e.target.value });
                          setSelectedPrice(null);
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ngày kết thúc
                      </label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md"
                        value={bookingData.checkOutDate}
                        onChange={(e) => {
                          setBookingData({ ...bookingData, checkOutDate: e.target.value });
                          setSelectedPrice(null);
                        }}
                      />
                    </div>
                  </>
                )}
                <div className="pt-4 border-t">
                  <div className="flex justify-between mb-4">
                    <span className="font-semibold">Tổng cộng:</span>
                    <span className="text-xl font-bold text-blue-600">
                      {new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND'
                      }).format((selectedPrice ?? tour.tourPrice) * bookingData.numberOfPeople)}
                    </span>
                  </div>
                  <button
                    onClick={handleBooking}
                    className="w-full bg-blue-600 text-white py-3 rounded-md font-semibold hover:bg-blue-700"
                  >
                    Đặt Tour
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <p className="text-gray-600 mb-4">Vui lòng đăng nhập để đặt tour</p>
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

export default TourDetail;

