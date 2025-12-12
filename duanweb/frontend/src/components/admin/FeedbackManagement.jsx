import { useState, useEffect } from 'react';
import axios from 'axios';
import StarRating from '../StarRating';

const FeedbackManagement = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [users, setUsers] = useState({});

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      const response = await axios.get('/api/feedback');
      setFeedbacks(response.data);
      

      const userIds = [...new Set(response.data.map(fb => fb.userId))];
      const userPromises = userIds.map(async (userId) => {
        try {

          return { [userId]: { username: `User ${userId.substring(0, 8)}` } };
        } catch (error) {
          return { [userId]: { username: 'Unknown User' } };
        }
      });
      const userData = await Promise.all(userPromises);
      const usersMap = Object.assign({}, ...userData);
      setUsers(usersMap);
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
    }
  };

  const getProductName = async (productId, productType) => {
    try {
      if (productType === 'tour') {
        const response = await axios.get(`/api/tours/${productId}`);
        return response.data.tourName;
      } else if (productType === 'hotel') {
        const response = await axios.get(`/api/hotels/${productId}`);
        return response.data.hotelName;
      } else if (productType === 'combo') {
        const response = await axios.get(`/api/combos/${productId}`);
        return response.data.comboName;
      }
    } catch (error) {
      return 'Unknown Product';
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-6">Tổng hợp Bình luận</h2>

      <div className="space-y-4">
        {feedbacks.length === 0 ? (
          <p className="text-gray-500">Chưa có bình luận nào</p>
        ) : (
          feedbacks.map((feedback) => (
            <div
              key={feedback.feedbackId || feedback.id}
              className="bg-white p-6 rounded-lg shadow-md"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg">
                    {feedback.productType === 'tour' && 'Tour: '}
                    {feedback.productType === 'hotel' && 'Khách sạn: '}
                    {feedback.productType === 'combo' && 'Combo: '}
                    {feedback.productId}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Bởi:{' '}
                    {feedback.username ||
                      users[feedback.userId]?.username ||
                      'Unknown User'}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center mb-2">
                    <StarRating rating={feedback.rating} readonly />
                    <span className="ml-2 text-gray-600">{feedback.rating}/5</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {new Date(
                      feedback.feedbackDate?.toDate?.() || feedback.feedbackDate
                    ).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
              {feedback.comment && (
                <p className="text-gray-700 mt-2">{feedback.comment}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default FeedbackManagement;

