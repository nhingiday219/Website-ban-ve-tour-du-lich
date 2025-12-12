const Region = require('../models/Region');

const getAllRegions = async (req, res) => {
  try {
    const regions = await Region.findAll();
    res.json(regions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRegionById = async (req, res) => {
  try {
    const region = await Region.findById(req.params.id);
    if (!region) {
      return res.status(404).json({ message: 'Region not found' });
    }
    res.json(region);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRegion = async (req, res) => {
  try {
    const regionId = await Region.create(req.body);
    res.status(201).json({ message: 'Region created successfully', regionId });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateRegion = async (req, res) => {
  try {
    await Region.update(req.params.id, req.body);
    res.json({ message: 'Region updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteRegion = async (req, res) => {
  try {
    await Region.delete(req.params.id);
    res.json({ message: 'Region deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllRegions,
  getRegionById,
  createRegion,
  updateRegion,
  deleteRegion
};

