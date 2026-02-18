// routes/station.routes.js

const express = require('express');
const { 
    getAllStations,
    createStation,
    updateStation,
    deleteStation,
    createBulkStations,
    getStationById
} = require('../controllers/station.controller');
// We now import the prediction routes separately
const { getPredictionsByStation } = require('../controllers/prediction.controller');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const router = express.Router();

router.get('/reverse-geocode', async (req, res) => {
  console.log(req.query);
  const { lat, lon } = req.query;
  if (!lat || !lon) {
    return res.status(400).json({ error: "Missing lat or lon" });
  }
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'AquaIntel/1.0 (your@email.com)' }
    });
    const data = await response.json();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch reverse geocode" });
  }
});

// --- Station Data Routes ---
router.post('/bulk', createBulkStations); // Specific routes first
router.post('/', createStation);
router.get('/', getAllStations);
router.get('/:id', getStationById);
router.put('/:id', updateStation);
router.delete('/:id', deleteStation);

// ✅ This route now correctly lives under a specific station ID
router.get('/:stationId/predictions', getPredictionsByStation);


module.exports = router;