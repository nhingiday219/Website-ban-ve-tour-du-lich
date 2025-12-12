import { useState, useEffect } from 'react';
import axios from 'axios';

const GuideManagement = () => {
  const [guides, setGuides] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingGuide, setEditingGuide] = useState(null);
  const [formData, setFormData] = useState({
    guideName: '',
    guidePhone: '',
    guideEmail: '',
    guideBio: '',
    guideAvatar: ''
  });

  useEffect(() => {
    fetchGuides();
  }, []);

  const handleAvatarUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({
        ...prev,
        guideAvatar: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const fetchGuides = async () => {
    try {
      const response = await axios.get('/api/guides');
      setGuides(response.data);
    } catch (error) {
      console.error('Error fetching guides:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingGuide) {
        await axios.put(`/api/guides/${editingGuide.guideId || editingGuide.id}`, formData);
      } else {
        await axios.post('/api/guides', formData);
      }
      setShowForm(false);
      setEditingGuide(null);
      setFormData({
        guideName: '',
        guidePhone: '',
        guideEmail: '',
        guideBio: '',
        guideAvatar: ''
      });
      fetchGuides();
    } catch (error) {
      alert('Lỗi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (guide) => {
    setEditingGuide(guide);
    setFormData({
      guideName: guide.guideName || '',
      guidePhone: guide.guidePhone || '',
      guideEmail: guide.guideEmail || '',
      guideBio: guide.guideBio || '',
      guideAvatar: guide.guideAvatar || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa hướng dẫn viên này?')) {
      try {
        await axios.delete(`/api/guides/${id}`);
        fetchGuides();
      } catch (error) {
        alert('Lỗi: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Danh sách Hướng dẫn viên</h2>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingGuide(null);
            setFormData({
              guideName: '',
              guidePhone: '',
              guideEmail: '',
              guideBio: '',
              guideAvatar: ''
            });
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Thêm Hướng dẫn viên mới
        </button>
      </div>

      {showForm && (
        <div className="mb-6 bg-gray-50 p-6 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">
            {editingGuide ? 'Chỉnh sửa Hướng dẫn viên' : 'Thêm Hướng dẫn viên mới'}
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tên
              </label>
              <input
                type="text"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.guideName}
                onChange={(e) => setFormData({ ...formData, guideName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Số điện thoại
              </label>
              <input
                type="tel"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.guidePhone}
                onChange={(e) => setFormData({ ...formData, guidePhone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.guideEmail}
                onChange={(e) => setFormData({ ...formData, guideEmail: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ảnh đại diện
              </label>
              <div className="flex items-center gap-4">
                <div>
                  <label className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer">
                    Chọn ảnh
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Chọn một ảnh để làm avatar cho hướng dẫn viên.
                  </p>
                </div>
                {formData.guideAvatar && (
                  <img
                    src={formData.guideAvatar}
                    alt="Avatar xem trước"
                    className="h-16 w-16 rounded-full object-cover border"
                  />
                )}
              </div>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tiểu sử
              </label>
              <textarea
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-md"
                value={formData.guideBio}
                onChange={(e) => setFormData({ ...formData, guideBio: e.target.value })}
              />
            </div>
            <div className="col-span-2 flex gap-4">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
              >
                {editingGuide ? 'Cập nhật' : 'Thêm mới'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingGuide(null);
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
                Tên
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Số điện thoại
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {guides.map((guide) => (
              <tr key={guide.guideId || guide.id}>
                <td className="px-6 py-4 whitespace-nowrap">{guide.guideName}</td>
                <td className="px-6 py-4 whitespace-nowrap">{guide.guidePhone}</td>
                <td className="px-6 py-4 whitespace-nowrap">{guide.guideEmail}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleEdit(guide)}
                    className="text-blue-600 hover:text-blue-900 mr-4"
                  >
                    Sửa
                  </button>
                  <button
                    onClick={() => handleDelete(guide.guideId || guide.id)}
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

export default GuideManagement;

