const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookingsByUser,
  getAllBookings,
  deleteBooking,
  getBookingById
} = require('../controllers/bookingController');

router.post('/', createBooking);
router.get('/user/:userId', getBookingsByUser);
router.get('/', getAllBookings);
router.delete('/:id', deleteBooking);
router.get('/:id', getBookingById);

module.exports = router;

