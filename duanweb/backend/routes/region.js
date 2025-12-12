const express = require('express');
const router = express.Router();
const {
  getAllRegions,
  getRegionById,
  createRegion,
  updateRegion,
  deleteRegion
} = require('../controllers/regionController');

router.get('/', getAllRegions);
router.get('/:id', getRegionById);
router.post('/', createRegion);
router.put('/:id', updateRegion);
router.delete('/:id', deleteRegion);

module.exports = router;

