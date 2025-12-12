const Combo = require('../models/Combo');
const Feedback = require('../models/Feedback');
const Image = require('../models/Image');

const getAllCombos = async (req, res) => {
  try {
    const combos = await Combo.findAll();
    for (let combo of combos) {
      combo.images = await Image.findByProduct(combo.comboId || combo.id, 'combo');
    }
    res.json(combos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getComboById = async (req, res) => {
  try {
    const combo = await Combo.findById(req.params.id);
    if (!combo) {
      return res.status(404).json({ message: 'Combo not found' });
    }
    combo.images = await Image.findByProduct(combo.comboId || combo.id, 'combo');
    combo.feedbacks = await Feedback.findByProduct(combo.comboId || combo.id, 'combo');
    res.json(combo);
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

const createCombo = async (req, res) => {
  try {
    const { images, departureDates, ...comboData } = req.body;
    const comboId = await Combo.create({
      ...comboData,
      departureDates: normalizeDepartureDates(departureDates)
    });
    
    
    if (images && Array.isArray(images) && images.length > 0) {
      for (let i = 0; i < images.length; i++) {
        const imageData = images[i];
        
        const imageUrl = typeof imageData === 'string' ? imageData : imageData.imageUrl;
        const isThumbnail = typeof imageData === 'object' ? (imageData.isThumbnail || i === 0) : (i === 0);
        
        if (imageUrl && imageUrl.trim()) {
          
          const trimmedUrl = imageUrl.trim();
          if (trimmedUrl.startsWith('data:image/')) {
            console.warn('Rejected base64 image URL for combo:', comboId);
            continue; 
          }
          if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
            console.warn('Invalid image URL format for combo:', comboId, trimmedUrl);
            continue; 
          }
          await Image.create({
            productId: comboId,
            productType: 'combo',
            imageUrl: trimmedUrl,
            isThumbnail: isThumbnail
          });
        }
      }
    }
    
    res.status(201).json({ message: 'Combo created successfully', comboId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCombo = async (req, res) => {
  try {
    const { images, departureDates, ...comboData } = req.body;
    await Combo.update(req.params.id, {
      ...comboData,
      ...(departureDates !== undefined && { departureDates: normalizeDepartureDates(departureDates) })
    });
    
   
    if (images !== undefined) {

      await Image.deleteByProduct(req.params.id, 'combo');
      
      // tao anh moi
      if (Array.isArray(images) && images.length > 0) {
        for (let i = 0; i < images.length; i++) {
          const imageData = images[i];
  
          const imageUrl = typeof imageData === 'string' ? imageData : imageData.imageUrl;
          const isThumbnail = typeof imageData === 'object' ? (imageData.isThumbnail || i === 0) : (i === 0);
          
          if (imageUrl && imageUrl.trim()) {
        
            const trimmedUrl = imageUrl.trim();
            if (trimmedUrl.startsWith('data:image/')) {
              console.warn('Rejected base64 image URL for combo:', req.params.id);
              continue; 
            }
            if (!trimmedUrl.startsWith('http://') && !trimmedUrl.startsWith('https://')) {
              console.warn('Invalid image URL format for combo:', req.params.id, trimmedUrl);
              continue; 
            }
            await Image.create({
              productId: req.params.id,
              productType: 'combo',
              imageUrl: trimmedUrl,
              isThumbnail: isThumbnail
            });
          }
        }
      }
    }
    
    res.json({ message: 'Combo updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCombo = async (req, res) => {
  try {
    await Combo.delete(req.params.id);
    res.json({ message: 'Combo deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const searchCombos = async (req, res) => {
  try {
    const { name, regionId } = req.query;
    let combos = [];

    if (regionId) {
      combos = await Combo.findByRegion(regionId);
    } else if (name) {
      combos = await Combo.searchByName(name);
    } else {
      combos = await Combo.findAll();
    }

    for (let combo of combos) {
      combo.images = await Image.findByProduct(combo.comboId || combo.id, 'combo');
    }

    res.json(combos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllCombos,
  getComboById,
  createCombo,
  updateCombo,
  deleteCombo,
  searchCombos
};

