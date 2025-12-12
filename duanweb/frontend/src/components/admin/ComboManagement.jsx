import { useState, useEffect } from 'react';
import axios from 'axios';
import { uploadMultipleImages } from '../../utils/uploadImage';

const ComboManagement = () => {
  const [combos, setCombos] = useState([]);
  const [tours, setTours] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [guides, setGuides] = useState([]);
  const [regions, setRegions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCombo, setEditingCombo] = useState(null);
  const [formData, setFormData] = useState({
    comboName: '',
    tourId: '',
    hotelId: '',
    comboPrice: '',
    comboDiscountedPrice: '',
    description: '',
    guideId: '',
    regionid: '',
    images: [],
    departureDates: [],
    itinerary: []
  });
  const [imageUrls, setImageUrls] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [scheduleEntries, setScheduleEntries] = useState([{ date: '', price: '' }]);
  const [itineraryEntries, setItineraryEntries] = useState([
    { dayTitle: 'Ngày 1', description: '' }
  ]);

  useEffect(() => {
    fetchCombos();
    fetchTours();
    fetchHotels();
    fetchGuides();
    fetchRegions();
  }, []);

  const fetchCombos = async () => {
    try {
      const response = await axios.get('/api/combos');
      setCombos(response.data);
    } catch (error) {
      console.error('Error fetching combos:', error);
    }
  };

  const fetchTours = async () => {
    try {
      const response = await axios.get('/api/tours');
      setTours(response.data);
    } catch (error) {
      console.error('Error fetching tours:', error);
    }
  };

  const fetchHotels = async () => {
    try {
      const response = await axios.get('/api/hotels');
      setHotels(response.data);
    } catch (error) {
      console.error('Error fetching hotels:', error);
    }
  };

  const fetchGuides = async () => {
    try {
      const response = await axios.get('/api/guides');
      setGuides(response.data);
    } catch (error) {
      console.error('Error fetching guides:', error);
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

  const addScheduleEntry = () => {
    setScheduleEntries([...scheduleEntries, { date: '', price: '' }]);
  };

  const updateScheduleEntry = (index, field, value) => {
    const updated = scheduleEntries.map((entry, idx) =>
      idx === index ? { ...entry, [field]: value } : entry
    );
    setScheduleEntries(updated);
  };

  const removeScheduleEntry = (index) => {
    setScheduleEntries(scheduleEntries.filter((_, idx) => idx !== index));
  };

  const addItineraryEntry = () => {
    const nextIndex = itineraryEntries.length + 1;
    setItineraryEntries([
      ...itineraryEntries,
      { dayTitle: `Ngày ${nextIndex}`, description: '' }
    ]);
  };

  const updateItineraryEntry = (index, field, value) => {
    const updated = itineraryEntries.map((entry, idx) =>
      idx === index ? { ...entry, [field]: value } : entry
    );
    setItineraryEntries(updated);
  };

  const removeItineraryEntry = (index) => {
    setItineraryEntries(itineraryEntries.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setUploadingImages(true);
      
      let images = [];
      

      let uploadedUrls = [];
      if (selectedImages.length > 0) {
        try {
          uploadedUrls = await uploadMultipleImages(
            selectedImages, 
            'combos',
            (current, total, fileName) => {
              console.log(`Uploading ${current}/${total}: ${fileName}`);
            }
          );
          console.log(`Successfully uploaded ${uploadedUrls.length} images`);
        } catch (uploadError) {
          console.error('Upload error:', uploadError);
          alert(`Lỗi upload ảnh: ${uploadError.message}\n\nVui lòng thử lại hoặc sử dụng URL ảnh thay thế.`);
          setUploadingImages(false);
          return;
        }
      }
      

      const urlImages = imageUrls
        .split('\n')
        .map(url => url.trim())
        .filter(url => url.length > 0);
      

      const totalCount = uploadedUrls.length + urlImages.length;
      const actualThumbnailIndex = thumbnailIndex < totalCount ? thumbnailIndex : 0;
      
 
      images = [
        ...uploadedUrls.map((url, index) => ({
          imageUrl: url,
          isThumbnail: index === actualThumbnailIndex
        })),
        ...urlImages.map((url, index) => ({
          imageUrl: url,
          isThumbnail: (uploadedUrls.length + index) === actualThumbnailIndex
        }))
      ];
      
      if (images.length === 0) {
        alert('Vui lòng thêm ít nhất một ảnh (upload từ máy tính hoặc nhập URL)');
        setUploadingImages(false);
        return;
      }

      const departureDates = scheduleEntries
        .filter(entry => entry.date)
        .map(entry => ({
          date: entry.date,
          price: entry.price ? Number(entry.price) : null
        }));

      const itinerary = itineraryEntries
        .filter(entry => entry.dayTitle || entry.description)
        .map((entry, index) => ({
          dayTitle: entry.dayTitle || `Ngày ${index + 1}`,
          description: entry.description || ''
        }));
      
      const submitData = {
        ...formData,
        images: images,
        departureDates,
        itinerary
      };
      
      if (editingCombo) {
        await axios.put(`/api/combos/${editingCombo.comboId || editingCombo.id}`, submitData);
        alert('Cập nhật combo thành công!');
      } else {
        await axios.post('/api/combos', submitData);
        alert('Thêm combo thành công!');
      }
      
      setShowForm(false);
      setEditingCombo(null);
      setFormData({
        comboName: '',
        tourId: '',
        hotelId: '',
        comboPrice: '',
        comboDiscountedPrice: '',
        description: '',
        guideId: '',
        regionid: '',
        images: [],
        departureDates: [],
        itinerary: []
      });
      setImageUrls('');
      setSelectedImages([]);
      setThumbnailIndex(0);
      setScheduleEntries([{ date: '', price: '' }]);
      setItineraryEntries([{ dayTitle: 'Ngày 1', description: '' }]);
      fetchCombos();
    } catch (error) {
      console.error('Submit error:', error);
      alert('Lỗi: ' + (error.response?.data?.message || error.message || 'Có lỗi xảy ra, vui lòng thử lại'));
    } finally {
      setUploadingImages(false);
    }
  };
  
  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedImages([...selectedImages, ...files]);
  };
  
  const removeSelectedImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const handleEdit = (combo) => {
    setEditingCombo(combo);
    setFormData({
      comboName: combo.comboName || '',
      tourId: combo.tourId || '',
      hotelId: combo.hotelId || '',
      comboPrice: combo.comboPrice || '',
      comboDiscountedPrice: combo.comboDiscountedPrice || '',
      description: combo.description || '',
      guideId: combo.guideId || '',
      regionid: combo.regionid || '',
      images: combo.images || [],
      departureDates: combo.departureDates || [],
      itinerary: combo.itinerary || []
    });

    if (combo.images && combo.images.length > 0) {
      setImageUrls(combo.images.map(img => img.imageUrl || img).join('\n'));

      const thumbnailIndex = combo.images.findIndex(img => img.isThumbnail === true);
      setThumbnailIndex(thumbnailIndex >= 0 ? thumbnailIndex : 0);
    } else {
      setImageUrls('');
      setThumbnailIndex(0);
    }
    setSelectedImages([]);
    if (combo.departureDates && combo.departureDates.length > 0) {
      setScheduleEntries(
        combo.departureDates.map(entry => ({
          date: entry.date || '',
          price: entry.price || ''
        }))
      );
    } else {
      setScheduleEntries([{ date: '', price: '' }]);
    }

    if (combo.itinerary && combo.itinerary.length > 0) {
      setItineraryEntries(
        combo.itinerary.map((entry, index) => ({
          dayTitle: entry.dayTitle || `Ngày ${index + 1}`,
          description: entry.description || ''
        }))
      );
    } else {
      setItineraryEntries([{ dayTitle: 'Ngày 1', description: '' }]);
    }
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa combo này?')) {
      try {
        await axios.delete(`/api/combos/${id}`);
        fetchCombos();
      } catch (error) {
        alert('Lỗi: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Danh sách Combo</h2>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingCombo(null);
            setFormData({
              comboName: '',
              tourId: '',
              hotelId: '',
              comboPrice: '',
              comboDiscountedPrice: '',
              description: '',
              guideId: '',
              regionid: '',
              images: []
            });
            setImageUrls('');
            setSelectedImages([]);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Thêm Combo mới
        </button>
      </div>

      {showForm && (
        <div className="mb-6 bg-gray-50 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">
            {editingCombo ? 'Chỉnh sửa Combo' : 'Thêm Combo mới'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên Combo
              </label>
              <input
                type="text"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.comboName}
                onChange={(e) => setFormData({ ...formData, comboName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tour
              </label>
              <select
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.tourId}
                onChange={(e) => setFormData({ ...formData, tourId: e.target.value })}
              >
                <option value="">Chọn Tour</option>
                {tours.map((tour) => (
                  <option key={tour.tourId || tour.id} value={tour.tourId || tour.id}>
                    {tour.tourName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khách sạn
              </label>
              <select
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.hotelId}
                onChange={(e) => setFormData({ ...formData, hotelId: e.target.value })}
              >
                <option value="">Chọn Khách sạn</option>
                {hotels.map((hotel) => (
                  <option key={hotel.hotelId || hotel.id} value={hotel.hotelId || hotel.id}>
                    {hotel.hotelName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Giá gốc (VND)
              </label>
              <input
                type="number"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.comboPrice}
                onChange={(e) => setFormData({ ...formData, comboPrice: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Giá khuyến mãi (VND)
              </label>
              <input
                type="number"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.comboDiscountedPrice}
                onChange={(e) => setFormData({ ...formData, comboDiscountedPrice: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hướng dẫn viên
              </label>
              <select
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.guideId}
                onChange={(e) => setFormData({ ...formData, guideId: e.target.value })}
              >
                <option value="">Chọn hướng dẫn viên</option>
                {guides.map((guide) => (
                  <option key={guide.guideId || guide.id} value={guide.guideId || guide.id}>
                    {guide.guideName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Khu vực
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.regionid}
                onChange={(e) => setFormData({ ...formData, regionid: e.target.value })}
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
                Mô tả
              </label>
              <textarea
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lộ trình theo ngày
              </label>
              <div className="space-y-3">
                {itineraryEntries.map((entry, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 md:grid-cols-4 gap-2 items-start bg-white border border-gray-200 rounded-lg p-3"
                  >
                    <div className="md:col-span-1">
                      <label className="text-xs text-gray-500">Tiêu đề ngày</label>
                      <input
                        type="text"
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                        value={entry.dayTitle}
                        onChange={(e) =>
                          updateItineraryEntry(index, 'dayTitle', e.target.value)
                        }
                        placeholder={`Ngày ${index + 1}`}
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className="text-xs text-gray-500">Nội dung</label>
                      <textarea
                        rows="2"
                        className="w-full px-3 py-1.5 border border-gray-300 rounded-md text-sm"
                        value={entry.description}
                        onChange={(e) =>
                          updateItineraryEntry(index, 'description', e.target.value)
                        }
                        placeholder="Ví dụ: Ngày 1 tham quan, ngày 2 nghỉ dưỡng..."
                      />
                    </div>
                    {itineraryEntries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItineraryEntry(index)}
                        className="text-red-600 hover:text-red-800 text-xs mt-5"
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addItineraryEntry}
                className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                + Thêm ngày trong lộ trình
              </button>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lịch khởi hành (Ngày & Giá)
              </label>
              <div className="space-y-3">
                {scheduleEntries.map((entry, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-500">Ngày khởi hành</label>
                      <input
                        type="date"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md"
                        value={entry.date}
                        onChange={(e) => updateScheduleEntry(index, 'date', e.target.value)}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-500">Giá (VND)</label>
                      <input
                        type="number"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md"
                        value={entry.price}
                        onChange={(e) => updateScheduleEntry(index, 'price', e.target.value)}
                        placeholder="Giá cho ngày này (tùy chọn)"
                      />
                    </div>
                    {scheduleEntries.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeScheduleEntry(index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addScheduleEntry}
                className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                + Thêm ngày khởi hành
              </button>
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
                {uploadingImages ? 'Đang upload ảnh...' : (editingCombo ? 'Cập nhật' : 'Thêm mới')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingCombo(null);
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
                Tên Combo
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Giá
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {combos.map((combo) => (
              <tr key={combo.comboId || combo.id}>
                <td className="px-6 py-4 whitespace-nowrap">{combo.comboName}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {combo.comboDiscountedPrice ? (
                    <>
                      <span className="line-through text-gray-400">
                        {new Intl.NumberFormat('vi-VN', {
                          style: 'currency',
                          currency: 'VND'
                        }).format(combo.comboPrice)}
                      </span>
                      <span className="ml-2 text-blue-600 font-bold">
                        {new Intl.NumberFormat('vi-VN', {
                          style: 'currency',
                          currency: 'VND'
                        }).format(combo.comboDiscountedPrice)}
                      </span>
                    </>
                  ) : (
                    new Intl.NumberFormat('vi-VN', {
                      style: 'currency',
                      currency: 'VND'
                    }).format(combo.comboPrice)
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleEdit(combo)}
                    className="text-blue-600 hover:text-blue-900 mr-4"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(combo.comboId || combo.id)}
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

export default ComboManagement;

