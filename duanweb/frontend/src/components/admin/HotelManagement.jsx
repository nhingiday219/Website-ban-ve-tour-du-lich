import { useState, useEffect } from 'react';
import axios from 'axios';
import { uploadMultipleImages } from '../../utils/uploadImage';

const HotelManagement = () => {
  const [hotels, setHotels] = useState([]);
  const [regions, setRegions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);
  const [formData, setFormData] = useState({
    hotelName: '',
    location: '',
    description: '',
    hotelPrice: '',
    amenities: '',
    regionId: '',
    images: [],
    roomTypes: [] 
  });
  const [imageUrls, setImageUrls] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [thumbnailIndex, setThumbnailIndex] = useState(0); 
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  useEffect(() => {
    fetchHotels();
    fetchRegions();
  }, []);

  const fetchHotels = async () => {
    try {
      const response = await axios.get('/api/hotels');
      setHotels(response.data);
    } catch (error) {
      console.error('Error fetching hotels:', error);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setUploadingImages(true);
      
      let images = [];
      
  
      let uploadedUrls = [];
      if (selectedImages.length > 0) {
        try {
          setUploadProgress(`Đang upload ảnh (0/${selectedImages.length})...`);
          uploadedUrls = await uploadMultipleImages(
            selectedImages, 
            'hotels',
            (current, total, fileName) => {
              setUploadProgress(`Đang upload ảnh (${current}/${total}): ${fileName}`);
              console.log(`Uploading ${current}/${total}: ${fileName}`);
            }
          );
          setUploadProgress(`Đã upload thành công ${uploadedUrls.length} ảnh!`);
          console.log(`Successfully uploaded ${uploadedUrls.length} images`);
        } catch (uploadError) {
          console.error('Upload error:', uploadError);
          setUploadProgress('');
          alert(`Lỗi upload ảnh: ${uploadError.message}\n\nVui lòng kiểm tra:\n- Kết nối internet\n- Cấu hình Firebase Storage\n- Hoặc sử dụng URL ảnh thay thế.`);
          setUploadingImages(false);
          return;
        }
      }
      
    
      const urlImages = imageUrls
        .split('\n')
        .map(url => url.trim())
        .filter(url => url.length > 0);
      

      const totalImages = [...uploadedUrls, ...urlImages];
      images = totalImages.map((url, index) => ({
        imageUrl: url,
        isThumbnail: index === thumbnailIndex
      }));
      
      if (images.length === 0) {
        alert('Vui lòng thêm ít nhất một ảnh (upload từ máy tính hoặc nhập URL)');
        setUploadingImages(false);
        return;
      }
      
      const submitData = {
        ...formData,
        images: images
      };
      
      if (editingHotel) {
        await axios.put(`/api/hotels/${editingHotel.hotelId || editingHotel.id}`, submitData);
        alert('Cập nhật khách sạn thành công!');
      } else {
        await axios.post('/api/hotels', submitData);
        alert('Thêm khách sạn thành công!');
      }
      
      setShowForm(false);
      setEditingHotel(null);
      setFormData({
        hotelName: '',
        location: '',
        description: '',
        hotelPrice: '',
        amenities: '',
        regionId: '',
        images: [],
        roomTypes: []
      });
      setImageUrls('');
      setSelectedImages([]);
      setThumbnailIndex(0);
      setUploadProgress('');
      fetchHotels();
    } catch (error) {
      console.error('Submit error:', error);
      setUploadProgress('');
      alert('Lỗi: ' + (error.response?.data?.message || error.message || 'Có lỗi xảy ra, vui lòng thử lại'));
    } finally {
      setUploadingImages(false);
      setUploadProgress('');
    }
  };
  
  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedImages([...selectedImages, ...files]);
  };
  
  const removeSelectedImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const handleEdit = (hotel) => {
    setEditingHotel(hotel);
    setFormData({
      hotelName: hotel.hotelName || '',
      location: hotel.location || '',
      description: hotel.description || '',
      hotelPrice: hotel.hotelPrice || '',
      amenities: hotel.amenities || '',
      regionId: hotel.regionId || '',
      images: hotel.images || [],
      roomTypes: hotel.roomTypes || []
    });

    if (hotel.images && hotel.images.length > 0) {
      setImageUrls(hotel.images.map(img => img.imageUrl || img).join('\n'));
 
      const thumbnailIndex = hotel.images.findIndex(img => img.isThumbnail === true);
      setThumbnailIndex(thumbnailIndex >= 0 ? thumbnailIndex : 0);
    } else {
      setImageUrls('');
      setThumbnailIndex(0);
    }
    setSelectedImages([]);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa khách sạn này?')) {
      try {
        await axios.delete(`/api/hotels/${id}`);
        fetchHotels();
      } catch (error) {
        alert('Lỗi: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Danh sách Khách sạn</h2>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingHotel(null);
            setFormData({
              hotelName: '',
              location: '',
              description: '',
              hotelPrice: '',
              amenities: '',
              regionId: '',
              images: [],
              roomTypes: []
            });
            setImageUrls('');
            setSelectedImages([]);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Thêm Khách sạn mới
        </button>
      </div>

      {showForm && (
        <div className="mb-6 bg-gray-50 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">
            {editingHotel ? 'Chỉnh sửa Khách sạn' : 'Thêm Khách sạn mới'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên Khách sạn
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.hotelName}
                onChange={(e) => setFormData({ ...formData, hotelName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Địa điểm
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mô tả
              </label>
              <textarea
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Giá (VND/đêm)
              </label>
              <input
                type="number"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.hotelPrice}
                onChange={(e) => setFormData({ ...formData, hotelPrice: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khu vực
              </label>
              <select
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.regionId}
                onChange={(e) => setFormData({ ...formData, regionId: e.target.value })}
              >
                <option value="">Chọn khu vực</option>
                {regions.map((region) => (
                  <option key={region.regionId || region.id} value={region.regionId || region.id}>
                    {region.regionName}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tiện ích
              </label>
              <textarea
                rows="2"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.amenities}
                onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
              />
            </div>

            {/* Room types section */}
            <div className="col-span-2">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Loại phòng & giá riêng
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      roomTypes: [
                        ...formData.roomTypes,
                        { name: '', price: '', description: '' }
                      ]
                    })
                  }
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  + Thêm loại phòng
                </button>
              </div>

              {formData.roomTypes.length === 0 && (
                <p className="text-xs text-gray-500 mb-2">
                  Chưa có loại phòng riêng. Bạn có thể thêm như: Phòng VIP, Phòng view biển, v.v...
                </p>
              )}

              <div className="space-y-3">
                {formData.roomTypes.map((room, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 md:grid-cols-3 gap-2 items-start bg-white border border-gray-200 rounded-lg p-3"
                  >
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Tên loại phòng
                      </label>
                      <input
                        type="text"
                        required
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                        value={room.name}
                        onChange={(e) => {
                          const newRoomTypes = [...formData.roomTypes];
                          newRoomTypes[index] = { ...newRoomTypes[index], name: e.target.value };
                          setFormData({ ...formData, roomTypes: newRoomTypes });
                        }}
                        placeholder="Ví dụ: Phòng VIP, View biển..."
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Giá (VND/đêm)
                      </label>
                      <input
                        type="number"
                        required
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                        value={room.price}
                        onChange={(e) => {
                          const newRoomTypes = [...formData.roomTypes];
                          newRoomTypes[index] = { ...newRoomTypes[index], price: e.target.value };
                          setFormData({ ...formData, roomTypes: newRoomTypes });
                        }}
                      />
                    </div>
                    <div className="flex gap-2 items-start">
                      <div className="flex-1">
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Mô tả (tuỳ chọn)
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                          value={room.description || ''}
                          onChange={(e) => {
                            const newRoomTypes = [...formData.roomTypes];
                            newRoomTypes[index] = {
                              ...newRoomTypes[index],
                              description: e.target.value
                            };
                            setFormData({ ...formData, roomTypes: newRoomTypes });
                          }}
                          placeholder="Ví dụ: Bao gồm buffet sáng..."
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const newRoomTypes = formData.roomTypes.filter((_, i) => i !== index);
                          setFormData({ ...formData, roomTypes: newRoomTypes });
                        }}
                        className="text-red-500 hover:text-red-700 text-xs mt-5"
                      >
                        Xoá
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hình ảnh
              </label>
              
              {/* File upload */}
              <div className="mb-4">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageSelect}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Chọn nhiều ảnh từ máy tính của bạn
                </p>
              </div>
              
              {/* Preview selected images */}
              {selectedImages.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Ảnh đã chọn ({selectedImages.length}):
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {selectedImages.map((file, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(file)}
                          alt={`Preview ${index + 1}`}
                          className={`w-full h-24 object-cover rounded border-2 ${
                            thumbnailIndex === index 
                              ? 'border-blue-500 ring-2 ring-blue-300' 
                              : 'border-gray-300'
                          }`}
                        />
                        {thumbnailIndex === index && (
                          <div className="absolute top-1 left-1 bg-blue-500 text-white text-xs px-2 py-0.5 rounded">
                            Ảnh đại diện
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removeSelectedImage(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                        >
                          ×
                        </button>
                        <button
                          type="button"
                          onClick={() => setThumbnailIndex(index)}
                          className={`absolute bottom-1 left-1 text-xs px-2 py-0.5 rounded ${
                            thumbnailIndex === index
                              ? 'bg-blue-500 text-white'
                              : 'bg-white text-gray-700 hover:bg-gray-100'
                          }`}
                          title="Đặt làm ảnh đại diện"
                        >
                          {thumbnailIndex === index ? '✓' : '★'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Manual URL input (optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hoặc nhập URL ảnh (tùy chọn)
                </label>
                <textarea
                  rows="2"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
                  value={imageUrls}
                  onChange={(e) => setImageUrls(e.target.value)}
                  placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Nhập URL hình ảnh, mỗi URL một dòng (nếu không upload từ máy tính)
                </p>
              </div>
            </div>
            <div className="col-span-2 flex gap-4">
              <button
                type="submit"
                disabled={uploadingImages}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {uploadingImages ? (uploadProgress || 'Đang upload ảnh...') : (editingHotel ? 'Cập nhật' : 'Thêm mới')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingHotel(null);
                }}
                className="bg-gray-300 text-gray-700 px-6 py-2 rounded-md hover:bg-gray-400"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Tên Khách sạn
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Địa điểm
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Giá
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Đánh giá
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {hotels.map((hotel) => (
              <tr key={hotel.hotelId || hotel.id}>
                <td className="px-6 py-4 whitespace-nowrap">{hotel.hotelName}</td>
                <td className="px-6 py-4 whitespace-nowrap">{hotel.location}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {hotel.roomTypes && hotel.roomTypes.length > 0 ? (
                    <div className="space-y-1 text-xs text-gray-700">
                      {hotel.roomTypes.map((room, idx) => (
                        <div key={idx} className="flex justify-between gap-2">
                          <span className="font-medium">{room.name}</span>
                          <span>
                            {new Intl.NumberFormat('vi-VN', {
                              style: 'currency',
                              currency: 'VND'
                            }).format(room.price || 0)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    new Intl.NumberFormat('vi-VN', {
                      style: 'currency',
                      currency: 'VND'
                    }).format(hotel.hotelPrice)
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {hotel.averageRating?.toFixed(1) || '0.0'} ⭐
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleEdit(hotel)}
                    className="text-blue-600 hover:text-blue-900 mr-4"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(hotel.hotelId || hotel.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HotelManagement;

