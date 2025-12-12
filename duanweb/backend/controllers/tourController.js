const Tour = require('../models/Tour');
const Feedback = require('../models/Feedback');
const Image = require('../models/Image');

const getAllTours = async (req, res) => {
  try {
    const tours = await Tour.findAll();
    // nhan hinh anh cho tung tour
    for (let tour of tours) {
      tour.images = await Image.findByProduct(tour.tourId || tour.id, 'tour');
    }
    res.json(tours);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTourById = async (req, res) => {
  try {
    const tour = await Tour.findById(req.params.id);
    if (!tour) {
      return res.status(404).json({ message: 'Tour not found' });
    }
    tour.images = await Image.findByProduct(tour.tourId || tour.id, 'tour');
    tour.feedbacks = await Feedback.findByProduct(tour.tourId || tour.id, 'tour');
    res.json(tour);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const normalizeDepartureDates = (dates) => {
  if (!dates) return [];
  if (!Array.isArray(dates)) return [];
  return dates
    .filter(date => date && date.date)
    .map(date => ({
      date: date.date,
      price: date.price || null
    }));
};

const createTour = async (req, res) => {
  try {
    const { images, departureDates, ...tourData } = req.body;
    const tourId = await Tour.create({
      ...tourData,
      departureDates: normalizeDepartureDates(departureDates)
    });
    
    // tao anh cho tour
    if (images && Array.isArray(images) && images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        const imageData = images[i];
        //nhan ca imageUrl va isThumbnail 
        const imageUrl = typeof imageData === 'string' ? imageData : imageData.imageUrl;
        const isThumbnail = typeof imageData === 'object' ? (imageData.isThumbnail || i === 0) : (i === 0);
        
        if (imageUrl && imageUrl.trim()) {
    
          const trimmedUrl = imageUrl.trim();
          if (trimmedUrl.startsWith('data:image/')) {
            console.warn('Rejected base64 image URL for tour:', tourId);
            continue; 
          }
          if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
            console.warn('Invalid image URL format for tour:', tourId, trimmedUrl);
            continue; // bo qua url khong hop le
          }
          await Image.create({
            productId: tourId,
            productType: 'tour',
            imageUrl: trimmedUrl,
            isThumbnail: isThumbnail
          });
        }
      }
    }
    
    res.status(201).json({ message: 'Tour created successfully', tourId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTour = async (req, res) => {
  try {
    const { images, departureDates, ...tourData } = req.body;
    await Tour.update(req.params.id, {
      ...tourData,
      ...(departureDates !== undefined && { departureDates: normalizeDepartureDates(departureDates) })
    });
    
    // cap nhan anh neu duoc cung cap
    if (images !== undefined) {
      // xoa anh da ton tai
      await Image.deleteByProduct(req.params.id, 'tour');
      
      // tao anh moi
      if (Array.isArray(images) && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const imageData = images[i];
         
          const imageUrl = typeof imageData === 'string' ? imageData : imageData.imageUrl;
          const isThumbnail = typeof imageData === 'object' ? (imageData.isThumbnail || i === 0) : (i === 0);
          
          if (imageUrl && imageUrl.trim()) {
           
            const trimmedUrl = imageUrl.trim();
            if (trimmedUrl.startsWith('data:image/')) {
              console.warn('Rejected base64 image URL for tour:', req.params.id);
              continue; 
            }
            if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
              console.warn('Invalid image URL format for tour:', req.params.id, trimmedUrl);
              continue; 
            }
            await Image.create({
              productId: req.params.id,
              productType: 'tour',
              imageUrl: trimmedUrl,
              isThumbnail: isThumbnail
            });
          }
        }
      }
    }
    
    res.json({ message: 'Tour updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTour = async (req, res) => {
  try {
    await Tour.delete(req.params.id);
    res.json({ message: 'Tour deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const searchTours = async (req, res) => {
  try {
    const { name, regionId } = req.query;
    let tours = [];

    if (regionId) {
      tours = await Tour.findByRegion(regionId);
    } else if (name) {
      tours = await Tour.searchByName(name);
    } else {
      tours = await Tour.findAll();
    }

    for (let tour of tours) {
      tour.images = await Image.findByProduct(tour.tourId || tour.id, 'tour');
    }

    res.json(tours);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllTours,
  getTourById,
  createTour,
  updateTour,
  deleteTour,
  searchTours
};

