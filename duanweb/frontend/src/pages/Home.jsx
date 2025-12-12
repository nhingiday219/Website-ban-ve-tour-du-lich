import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [filter, setFilter] = useState('all'); // all, tour, hotel, combo
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  
  const banners = ['/images/anhBia1.png', '/images/anhBia2.png'];

  useEffect(() => {
    fetchData();
    fetchRegions();
  }, []);

  useEffect(() => {
    applyFilters();
    setCurrentPage(1); // Reset về trang 1 khi filter thay đổi
  }, [items, filter, searchTerm, selectedRegion]);

  // tu dong chuyen banner
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBannerIndex((prevIndex) => (prevIndex + 1) % banners.length);
    }, 5000); // chuyen moi 5000(5giay)

    return () => clearInterval(interval);
  }, [banners.length]);

  const fetchData = async () => {
    try {
      const [toursRes, hotelsRes, combosRes] = await Promise.all([
        axios.get('/api/tours'),
        axios.get('/api/hotels'),
        axios.get('/api/combos')
      ]);

      const allItems = [
        ...toursRes.data.map(item => ({ ...item, type: 'tour' })),
        ...hotelsRes.data.map(item => ({ ...item, type: 'hotel' })),
        ...combosRes.data.map(item => ({ ...item, type: 'combo' }))
      ];

      setItems(allItems);
      setFilteredItems(allItems);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const fetchRegions = async () => {
    try {
      const response = await axios.get('/api/regions');
      setRegions(response.data);
    } catch (error) {
      console.error('Error fetching regions:', error);
    }
  };

  const applyFilters = () => {
    let filtered = items;


    if (filter !== 'all') {
      filtered = filtered.filter(item => item.type === filter);
    }


    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(item => {
        const name = item.tourName || item.hotelName || item.comboName || '';
        return name.toLowerCase().includes(term);
      });
    }


    if (selectedRegion) {
      filtered = filtered.filter(item => {
        const regionId = item.regionId || item.regionid || '';
        return regionId === selectedRegion;
      });
    }

    setFilteredItems(filtered);
  };

  const getItemName = (item) => {
    return item.tourName || item.hotelName || item.comboName || 'Không có tên';
  };

  const getItemPrice = (item) => {
    return item.tourPrice || item.hotelPrice || item.comboPrice || 0;
  };

  const getItemImage = (item) => {
    if (item.images && item.images.length > 0) {

      const thumbnailImage = item.images.find(img => img.isThumbnail === true);
      if (thumbnailImage) {
        return thumbnailImage.imageUrl || thumbnailImage;
      }
 
      return item.images[0].imageUrl || item.images[0];
    }
    return 'https://via.placeholder.com/400x300?text=No+Image';
  };

  const getDetailLink = (item) => {
    if (item.type === 'tour') return `/tour/${item.tourId || item.id}`;
    if (item.type === 'hotel') return `/hotel/${item.hotelId || item.id}`;
    if (item.type === 'combo') return `/combo/${item.comboId || item.id}`;
    return '#';
  };


  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = filteredItems.slice(startIndex, endIndex);


  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5; 
    
    if (totalPages <= maxVisiblePages) {
      
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Nếu tổng số trang > 5, hiển thị logic thông minh
      if (currentPage <= 3) {
        // Ở đầu: 1, 2, 3, 4, 5
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
      } else if (currentPage >= totalPages - 2) {
        // Ở cuối: ... n-4, n-3, n-2, n-1, n
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Ở giữa: ... p-1, p, p+1 ...
        for (let i = currentPage - 2; i <= currentPage + 2; i++) {
          pages.push(i);
        }
      }
    }
    return pages;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl">Đang tải...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero Section */}
      <section className="relative">
        <div className="relative h-[420px] md:h-[500px] w-full overflow-hidden">
          {banners.map((banner, index) => (
            <div
              key={index}
              className={`absolute inset-0 bg-center bg-cover transition-opacity duration-1000 ${
                index === currentBannerIndex ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ backgroundImage: `url('${banner}')` }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
          <div className="relative z-10 h-full flex flex-col items-center justify-center text-center text-white px-4">
            <p className="uppercase tracking-[0.5em] text-xs md:text-sm text-white/80">
              GoGoTravel
            </p>
            <h1 className="text-3xl md:text-5xl font-extrabold mt-4 mb-4 text-center text-white-600 
               shadow-lg transition-transform transform hover:scale-105 hover:text-blue-800">
                Khám phá thế giới theo cách của bạn
            </h1>
            
          </div>
          
          {/* Banner indicators */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20 flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBannerIndex(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentBannerIndex
                    ? 'w-8 bg-white'
                    : 'w-2 bg-white/50 hover:bg-white/75'
                }`}
                aria-label={`Chuyển đến ảnh ${index + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Floating search card */}
        <div className="container mx-auto px-4">
          <div className="relative -mt-16 md:-mt-20">
            <div className="bg-white/95 backdrop-blur rounded-3xl shadow-2xl border border-white/60 p-6 md:p-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-gray-600">Bạn muốn đi đâu?</span>
                  <input
                    type="text"
                    placeholder="Đà Nẵng nay trời đẹp lắm!!"
                    className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-gray-600">Chọn khu vực</span>
                  <select
                    className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white appearance-none"
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                  >
                    <option value="">Tất cả khu vực</option>
                    {regions.map(region => (
                      <option key={region.regionId || region.id} value={region.regionId || region.id}>
                        {region.regionName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-gray-600">Loại hình</span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Tất cả', value: 'all' },
                      { label: 'Tour', value: 'tour' },
                      { label: 'Khách sạn', value: 'hotel' },
                      { label: 'Combo', value: 'combo' }
                    ].map(option => (
                      <button
                        key={option.value}
                        onClick={() => setFilter(option.value)}
                        className={`px-4 py-2 rounded-2xl text-sm font-medium transition ${
                          filter === option.value
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        type="button"
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Content */}
      <div className="container mx-auto px-4 pb-12 pt-16 md:pt-20">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-10 text-gray-900">
          Tìm và khám phá thế giới!!
        </h2>

        {/* Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentItems.map((item) => (
            <Link
              key={item.id || item.tourId || item.hotelId || item.comboId}
              to={getDetailLink(item)}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow"
            >
              <img
                src={getItemImage(item)}
                alt={getItemName(item)}
                className="w-full h-48 object-cover"
              />
              <div className="p-5">
                <h3 className="text-xl font-semibold mb-2">{getItemName(item)}</h3>
                <p className="text-gray-600 mb-3">
                  {item.location || item.description?.substring(0, 100)}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold text-blue-600">
                    {new Intl.NumberFormat('vi-VN', {
                      style: 'currency',
                      currency: 'VND'
                    }).format(getItemPrice(item))}
                  </span>
                  {item.averageRating > 0 && (
                    <div className="flex items-center">
                      <span className="text-yellow-500">★</span>
                      <span className="ml-1">{item.averageRating.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-xl">Không tìm thấy kết quả nào</p>
          </div>
        )}

        {/* Pagination */}
        {filteredItems.length > 0 && totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-12">
            {/* Previous Button */}
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentPage === 1
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md'
              }`}
            >
              ←
            </button>

            {/* Page Numbers */}
            {(() => {
              const pageNumbers = getPageNumbers();
              const firstPage = pageNumbers[0];
              const lastPage = pageNumbers[pageNumbers.length - 1];
              const showEllipsisBefore = firstPage > 1;
              const showEllipsisAfter = lastPage < totalPages;

              return (
                <>
                  {showEllipsisBefore && (
                    <>
                      <button
                        onClick={() => setCurrentPage(1)}
                        className={`px-4 py-2 rounded-lg font-medium transition ${
                          currentPage === 1
                            ? 'bg-orange-500 text-white shadow-md'
                            : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md'
                        }`}
                      >
                        1
                      </button>
                      {firstPage > 2 && (
                        <span className="px-2 text-gray-500">...</span>
                      )}
                    </>
                  )}
                  {pageNumbers.filter(pageNum => {
                    
                    if (showEllipsisBefore && pageNum === 1) return false;
                    if (showEllipsisAfter && pageNum === totalPages) return false;
                    return true;
                  }).map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-4 py-2 rounded-lg font-medium transition ${
                        currentPage === pageNum
                          ? 'bg-orange-500 text-white shadow-md'
                          : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                  {showEllipsisAfter && (
                    <>
                      {lastPage < totalPages - 1 && (
                        <span className="px-2 text-gray-500">...</span>
                      )}
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        className={`px-4 py-2 rounded-lg font-medium transition ${
                          currentPage === totalPages
                            ? 'bg-orange-500 text-white shadow-md'
                            : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md'
                        }`}
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                </>
              );
            })()}

            {/* Next Button */}
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                currentPage === totalPages
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md'
              }`}
            >
              →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;

