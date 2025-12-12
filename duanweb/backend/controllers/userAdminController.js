const admin = require('firebase-admin');
const User = require('../models/User');

// Middleware để xác nhận người dùng là ADMIN
const assertAdmin = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  if (req.user.roleId !== 'admin') {
    return res.status(403).json({ message: 'Chỉ ADMIN mới có quyền truy cập chức năng này' });
  }
  return null;
};


const getMe = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User không tồn tại' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({ message: 'Lỗi khi lấy thông tin người dùng' });
  }
};


const updateMe = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { fullName, dateOfBirth, phone } = req.body;

    await User.update(userId, {
      fullName: fullName || '',
      dateOfBirth: dateOfBirth || null,
      phone: phone || ''
    });

    const user = await User.findById(userId);
    res.json({ message: 'Cập nhật thông tin cá nhân thành công', user });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ message: 'Lỗi khi cập nhật thông tin người dùng' });
  }
};


const getAllUsers = async (req, res) => {
  try {
    const adminCheck = await assertAdmin(req, res);
    if (adminCheck) return;

    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ message: 'Lỗi khi lấy danh sách người dùng' });
  }
};


const getUserById = async (req, res) => {
  try {
    const adminCheck = await assertAdmin(req, res);
    if (adminCheck) return;

    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User không tồn tại' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error getting user by id:', error);
    res.status(500).json({ message: 'Lỗi khi lấy thông tin người dùng' });
  }
};


const updateUserRole = async (req, res) => {
  try {
    const adminCheck = await assertAdmin(req, res);
    if (adminCheck) return;

    const { id } = req.params;
    const { roleId } = req.body;

    if (!roleId) {
      return res.status(400).json({ message: 'roleId là bắt buộc' });
    }

    await User.update(id, { roleId });
    const user = await User.findById(id);
    res.json({ message: 'Cập nhật vai trò thành công', user });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ message: 'Lỗi khi cập nhật vai trò người dùng' });
  }
};


const deleteUser = async (req, res) => {
  try {
    const adminCheck = await assertAdmin(req, res);
    if (adminCheck) return;

    const { id } = req.params;

 
    try {
      await admin.auth().deleteUser(id);
    } catch (err) {
      console.warn('Could not delete user from Firebase Auth (may not exist):', err.message);
    }

    await User.delete(id);
    res.json({ message: 'Xoá người dùng thành công' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Lỗi khi xoá người dùng' });
  }
};

module.exports = {
  getMe,
  updateMe,
  getAllUsers,
  getUserById,
  updateUserRole,
  deleteUser
};


