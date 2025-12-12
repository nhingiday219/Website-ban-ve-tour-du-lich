import { useEffect, useState } from 'react';
import axios from 'axios';

const GuideList = () => {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGuides = async () => {
      try {
        const response = await axios.get('/api/guides');
        setGuides(response.data || []);
      } catch (error) {
        console.error('Error fetching guides:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGuides();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl">Đang tải danh sách hướng dẫn viên...</div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-6 text-center" style={{ color: '#FF3333' }}>
          Thông tin Hướng dẫn viên
        </h1>
        <p className="text-center text-gray-600 mb-10">
          Danh sách các hướng dẫn viên của GoGoTravel do quản trị viên quản lý.
        </p>

        {guides.length === 0 ? (
          <div className="text-center text-gray-500">
            Hiện chưa có hướng dẫn viên nào trong hệ thống.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {guides.map((guide) => (
              <div
                key={guide.guideId || guide.id}
                className="bg-white rounded-xl shadow-md p-6 flex flex-col"
              >
                <div className="flex items-center gap-4 mb-4">
                  {guide.guideAvatar ? (
                    <img
                      src={guide.guideAvatar}
                      alt={guide.guideName}
                      className="h-12 w-12 rounded-full object-cover border"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-semibold">
                      {guide.guideName?.charAt(0)?.toUpperCase() || 'G'}
                    </div>
                  )}
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {guide.guideName}
                    </h2>
                    <p className="text-sm text-gray-500">Hướng dẫn viên du lịch</p>
                  </div>
                </div>

                {guide.guideBio && (
                  <p className="text-gray-700 text-sm mb-4 line-clamp-4">
                    {guide.guideBio}
                  </p>
                )}

                <div className="mt-auto pt-4 border-t border-gray-100 space-y-1 text-sm">
                  {guide.guidePhone && (
                    <p>
                      <span className="font-semibold text-gray-700">Điện thoại:</span>{' '}
                      <a
                        href={`tel:${guide.guidePhone}`}
                        className="text-blue-600 hover:underline"
                      >
                        {guide.guidePhone}
                      </a>
                    </p>
                  )}
                  {guide.guideEmail && (
                    <p>
                      <span className="font-semibold text-gray-700">Email:</span>{' '}
                      <a
                        href={`mailto:${guide.guideEmail}`}
                        className="text-blue-600 hover:underline"
                      >
                        {guide.guideEmail}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GuideList;


