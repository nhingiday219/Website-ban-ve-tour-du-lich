import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import StarRating from './StarRating';

const CommentSection = ({ productId, productType, feedbacks = [], onFeedbackAdded }) => {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Vui lòng đăng nhập để bình luận');
      return;
    }
    if (rating === 0) {
      alert('Vui lòng chọn số sao đánh giá');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post('/api/feedback', {
        userId: user.userId,
        username: user.username,
        productId,
        productType,
        rating,
        comment
      });
      setComment('');
      setRating(0);
      if (onFeedbackAdded) {
        onFeedbackAdded();
      }
    } catch (error) {
      alert('Gửi bình luận thất bại: ' + (error.response?.data?.message || error.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8 bg-gray-50 p-4 rounded-lg">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Đánh giá của bạn
            </label>
            <StarRating rating={rating} onRatingChange={setRating} />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bình luận
            </label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              rows="4"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm của bạn..."
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {submitting ? 'Đang gửi...' : 'Gửi bình luận'}
          </button>
        </form>
      ) : (
        <div className="mb-8 bg-gray-50 p-4 rounded-lg text-center">
          <p className="text-gray-600">Vui lòng đăng nhập để bình luận và đánh giá</p>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-xl font-semibold mb-4">
          Bình luận ({feedbacks.length})
        </h3>
        {feedbacks.length === 0 ? (
          <p className="text-gray-500">Chưa có bình luận nào</p>
        ) : (
          feedbacks.map((feedback) => {
            const displayName =
              feedback.username || feedback.userName || 'Người dùng';
            const dateValue =
              feedback.feedbackDate?.toDate?.() || feedback.feedbackDate;

            return (
              <div
                key={feedback.feedbackId || feedback.id}
                className="bg-white p-4 rounded-lg shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {displayName}
                    </p>
                    <div className="flex items-center mt-1">
                      <StarRating rating={feedback.rating} readonly />
                      {dateValue && (
                        <span className="ml-2 text-xs text-gray-500">
                          {new Date(dateValue).toLocaleDateString('vi-VN')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              {feedback.comment && (
                <p className="text-gray-700 mt-2">{feedback.comment}</p>
              )}
            </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CommentSection;

