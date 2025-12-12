const express = require('express');
const router = express.Router();
const {
  getAllCombos,
  getComboById,
  createCombo,
  updateCombo,
  deleteCombo,
  searchCombos
} = require('../controllers/comboController');

router.get('/', getAllCombos);
router.get('/search', searchCombos);
router.get('/:id', getComboById);
router.post('/', createCombo);
router.put('/:id', updateCombo);
router.delete('/:id', deleteCombo);

module.exports = router;

