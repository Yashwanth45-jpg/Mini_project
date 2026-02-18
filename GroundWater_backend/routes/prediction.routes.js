// src/routes/prediction.routes.js

const express = require('express');
const { 
    triggerNewPrediction,
    getAllPredictions,
    getPredictionById,
    getCriticalAlerts,
    predictByLocation
} = require('../controllers/prediction.controller');

const router = express.Router();

router.post('/by-location', predictByLocation);


// The POST route should be here
router.post('/trigger', triggerNewPrediction);

// GET routes
router.get('/', getAllPredictions);
router.get('/critical-alerts', getCriticalAlerts);
router.get('/:id', getPredictionById);

module.exports = router;