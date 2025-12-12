const Hotel = require('../models/Hotel');
const Feedback = require('../models/Feedback');
const Image = require('../models/Image');

const getAllHotels = async (req, res) => {
  try {
    const hotels = await Hotel.findAll();
    for (let hotel of hotels) {
      hotel.images = await Image.findByProduct(hotel.hotelId || hotel.id, 'hotel');
    }
    res.json(hotels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getHotelById = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) {
      return res.status(404).json({ message: 'Hotel not found' });
    }
    hotel.images = await Image.findByProduct(hotel.hotelId || hotel.id, 'hotel');
    hotel.feedbacks = await Feedback.findByProduct(hotel.hotelId || hotel.id, 'hotel');
    res.json(hotel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createHotel = async (req, res) => {
  try {
    const { images, ...hotelData } = req.body;
    const hotelId = await Hotel.create(hotelData);
    
    // Create images if provided
    if (images && Array.isArray(images) && images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        const imageData = images[i];
        // Support both string URLs and object with imageUrl and isThumbnail
        const imageUrl = typeof imageData === 'string' ? imageData : imageData.imageUrl;
        const isThumbnail = typeof imageData === 'object' ? (imageData.isThumbnail || i === 0) : (i === 0);
        
        if (imageUrl && imageUrl.trim()) {
          // Validate: reject base64 data URLs, only accept HTTP/HTTPS URLs
          const trimmedUrl = imageUrl.trim();
          if (trimmedUrl.startsWith('data:image/')) {
            console.warn('Rejected base64 image URL for hotel:', hotelId);
            continue; // Skip base64 images
          }
          if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
            console.warn('Invalid image URL format for hotel:', hotelId, trimmedUrl);
            continue; // Skip invalid URLs
          }
          await Image.create({
            productId: hotelId,
            productType: 'hotel',
            imageUrl: trimmedUrl,
            isThumbnail: isThumbnail
          });
        }
      }
    }
    
    res.status(201).json({ message: 'Hotel created successfully', hotelId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateHotel = async (req, res) => {
  try {
    const { images, ...hotelData } = req.body;
    await Hotel.update(req.params.id, hotelData);
    
    // Update images if provided
    if (images !== undefined) {
      // Delete existing images
      await Image.deleteByProduct(req.params.id, 'hotel');
      
      // Create new images
      if (Array.isArray(images) && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const imageData = images[i];
          // Support both string URLs and object with imageUrl and isThumbnail
          const imageUrl = typeof imageData === 'string' ? imageData : imageData.imageUrl;
          const isThumbnail = typeof imageData === 'object' ? (imageData.isThumbnail || i === 0) : (i === 0);
          
          if (imageUrl && imageUrl.trim()) {
            // Validate: reject base64 data URLs, only accept HTTP/HTTPS URLs
            const trimmedUrl = imageUrl.trim();
            if (trimmedUrl.startsWith('data:image/')) {
              console.warn('Rejected base64 image URL for hotel:', req.params.id);
              continue; // Skip base64 images
            }
            if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
              console.warn('Invalid image URL format for hotel:', req.params.id, trimmedUrl);
              continue; // Skip invalid URLs
            }
            await Image.create({
              productId: req.params.id,
              productType: 'hotel',
              imageUrl: trimmedUrl,
              isThumbnail: isThumbnail
            });
          }
        }
      }
    }
    
    res.json({ message: 'Hotel updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteHotel = async (req, res) => {
  try {
    await Hotel.delete(req.params.id);
    res.json({ message: 'Hotel deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const searchHotels = async (req, res) => {
  try {
    const { name, regionId } = req.query;
    let hotels = [];

    if (regionId) {
      hotels = await Hotel.findByRegion(regionId);
    } else if (name) {
      hotels = await Hotel.searchByName(name);
    } else {
      hotels = await Hotel.findAll();
    }

    for (let hotel of hotels) {
      hotel.images = await Image.findByProduct(hotel.hotelId || hotel.id, 'hotel');
    }

    res.json(hotels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
  searchHotels
};

