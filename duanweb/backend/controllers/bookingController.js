const Booking = require('../models/Booking');
const Tour = require('../models/Tour');
const Hotel = require('../models/Hotel');
const Combo = require('../models/Combo');
const Guide = require('../models/Guide');
const Image = require('../models/Image');

const createBooking = async (req, res) => {
  try {
    const bookingId = await Booking.create(req.body);
    res.status(201).json({ message: 'Booking created successfully', bookingId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBookingsByUser = async (req, res) => {
  try {
    const bookings = await Booking.findByUserId(req.params.userId);
    

    const enrichedBookings = await Promise.all(
      bookings.map(async (booking) => {
        const enriched = { ...booking };
        
        if (booking.tourId) {
          const tour = await Tour.findById(booking.tourId);
          if (tour) {
            tour.images = await Image.findByProduct(booking.tourId, 'tour');
            enriched.tour = tour;
          }
        }
        
        if (booking.hotelId) {
          const hotel = await Hotel.findById(booking.hotelId);
          if (hotel) {
            hotel.images = await Image.findByProduct(booking.hotelId, 'hotel');
            enriched.hotel = hotel;
          }
        }
        
        if (booking.comboId) {
          const combo = await Combo.findById(booking.comboId);
          if (combo) {
            combo.images = await Image.findByProduct(booking.comboId, 'combo');
            enriched.combo = combo;
          }
        }
        
        if (booking.guideId) {
          const guide = await Guide.findById(booking.guideId);
          enriched.guide = guide;
        }
        
        return enriched;
      })
    );
    
    res.json(enrichedBookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll();
    
    // Enrich bookings with product details
    const enrichedBookings = await Promise.all(
      bookings.map(async (booking) => {
        const enriched = { ...booking };
        
        if (booking.tourId) {
          const tour = await Tour.findById(booking.tourId);
          if (tour) {
            tour.images = await Image.findByProduct(booking.tourId, 'tour');
            enriched.tour = tour;
          }
        }
        
        if (booking.hotelId) {
          const hotel = await Hotel.findById(booking.hotelId);
          if (hotel) {
            hotel.images = await Image.findByProduct(booking.hotelId, 'hotel');
            enriched.hotel = hotel;
          }
        }
        
        if (booking.comboId) {
          const combo = await Combo.findById(booking.comboId);
          if (combo) {
            combo.images = await Image.findByProduct(booking.comboId, 'combo');
            enriched.combo = combo;
          }
        }
        
        if (booking.guideId) {
          const guide = await Guide.findById(booking.guideId);
          enriched.guide = guide;
        }
        
        return enriched;
      })
    );
    
    res.json(enrichedBookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Delete booking
    await Booking.delete(id);
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBooking,
  getBookingsByUser,
  getAllBookings,
  deleteBooking,
  getBookingById
};

