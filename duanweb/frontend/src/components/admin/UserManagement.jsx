import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const formatDate = (dateString) => {
  if (!dateString) return 'Chưa cập nhật';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Không xác định';
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

const UserManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('/api/users');
      setUsers(res.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      alert('Không thể tải danh sách người dùng. Vui lòng kiểm tra quyền admin.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.roleId === 'admin') {
      fetchUsers();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleChangeRole = async (userId, newRole) => {
    if (!window.confirm('Bạn có chắc muốn thay đổi vai trò người dùng này?')) return;
    setUpdatingId(userId);
    try {
      await axios.patch(`/api/users/${userId}/role`, { roleId: newRole });
      await fetchUsers();
    } catch (error) {
      console.error('Error updating role:', error);
      alert('Cập nhật vai trò thất bại.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Bạn có chắc chắn muốn xoá người dùng này khỏi hệ thống?')) return;
    setUpdatingId(userId);
    try {
      await axios.delete(`/api/users/${userId}`);
      await fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Xoá người dùng thất bại.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Đang tải danh sách người dùng...</div>;
  }

  if (user?.roleId !== 'admin') {
    return <div className="text-center py-8 text-red-500">Chỉ ADMIN mới xem được trang này.</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Quản lý người dùng</h2>
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Họ tên
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Số điện thoại
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Ngày sinh
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Vai trò
              </th>
              <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Thao tác
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u.userId || u.id}>
                <td className="px-4 py-2 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{u.fullName || u.username}</div>
                </td>
                <td className="px-4 py-2 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{u.email}</div>
                </td>
                <td className="px-4 py-2 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{u.phone || '—'}</div>
                </td>
                <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {formatDate(u.dateOfBirth)}
                </td>
                <td className="px-4 py-2 whitespace-nowrap">
                  <select
                    value={u.roleId || 'user'}
                    onChange={(e) => handleChangeRole(u.userId || u.id, e.target.value)}
                    disabled={updatingId === (u.userId || u.id)}
                    className="border border-gray-300 rounded-md px-2 py-1 text-sm"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-2 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <button
                    onClick={() => handleDeleteUser(u.userId || u.id)}
                    disabled={updatingId === (u.userId || u.id)}
                    className="text-red-600 hover:text-red-800 disabled:opacity-50"
                  >
                    Xoá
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

export default UserManagement;


