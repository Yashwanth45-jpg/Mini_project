// src/controllers/prediction.controller.js

const Station = require('../models/Station.models');
const Prediction = require('../models/Prediction.models');
const axios = require('axios');

// This utility function is now exported to be used by the station controller as well
async function triggerPredictionAndSave(stationData) {
    try {
        const mlInput = {
            village_name: stationData.village,
            temperature: stationData.temperature ?? 30,
            rainfall: stationData.rainfall ?? 40,
            ph: stationData.ph ?? 7,
            dissolved_oxygen: stationData.dissolved_oxygen ?? 8,
            current_water_level: stationData.latestLevel ?? 3,
            latitude: stationData.latitude,
            longitude: stationData.longitude,
            station_id: stationData._id
        };

        const mlResponse = await axios.post('http://localhost:5000/predict', mlInput, {
            timeout: 15000,
            headers: { 'Content-Type': 'application/json' }
        });

        const pred = mlResponse.data;
        const ip = pred.input_parameters || {};

        const predDoc = new Prediction({
            stationId: stationData._id,
            village_name: pred.village_name || stationData.village,
            latitude: stationData.latitude,
            longitude: stationData.longitude,
            input_parameters: {
                temperature: ip.temperature ?? stationData.temperature ?? mlInput.temperature,
                rainfall: ip.rainfall ?? stationData.rainfall ?? mlInput.rainfall,
                ph: ip.ph ?? stationData.ph ?? mlInput.ph,
                dissolved_oxygen: ip.dissolved_oxygen ?? stationData.dissolved_oxygen ?? mlInput.dissolved_oxygen,
                current_water_level: ip.current_water_level ?? pred.current_water_level ?? stationData.latestLevel ?? mlInput.current_water_level
            },
            days_until_crisis: pred.days_until_crisis,
            crisis_message: pred.crisis_message,
            alert_level: pred.alert_level,
            confidence_score: pred.confidence_score,
            recommendations: pred.recommendations,
            forecast_7_days: pred.forecast_7_days,
            model_info: pred.model_info,
        });

        await predDoc.save();
        return predDoc;
    } catch (error) {
        console.error("Prediction error:", error.message);
        return null;
    }
}

// ========== Prediction Trigger ==========
exports.triggerNewPrediction = async (req, res) => {
    try {
        const { station_id, ...fields } = req.body;
        let stationDoc = null;

        if (station_id) {
            stationDoc = await Station.findById(station_id);
            if (!stationDoc) return res.status(404).json({ message: 'Station not found.' });
        }

        const dataToPredict = stationDoc ? { ...stationDoc.toObject(), ...fields } : { ...fields };

        // Validate that all required fields are present
        if (!dataToPredict.village || dataToPredict.latitude === undefined || dataToPredict.longitude === undefined) {
            return res.status(400).json({ message: 'Missing required location fields for prediction.' });
        }

        const predictionResult = await triggerPredictionAndSave(dataToPredict);
        if (!predictionResult) throw new Error("Prediction failed to save.");
        
        res.status(201).json({ message: "Prediction successful", prediction: predictionResult });
    } catch (error) {
        res.status(500).json({ message: error.message || "ML prediction failed." });
    }
};


// ========== Prediction Queries ==========
exports.getAllPredictions = async (req, res) => {
    try {
        const {
            page = 1, limit = 20, alert_level,
            village_name, sort_by = 'prediction_date', sort_order = 'desc'
        } = req.query;

        const filter = { is_active: true };
        if (alert_level) filter.alert_level = alert_level;
        if (village_name) filter.village_name = new RegExp(village_name, 'i');

        const sortQuery = { [sort_by]: sort_order === 'asc' ? 1 : -1 };

        const predictions = await Prediction.find(filter)
            .populate('stationId', 'name state district block village')
            .sort(sortQuery)
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit))
            .exec();

        const total = await Prediction.countDocuments(filter);

        res.json({
            predictions,
            pagination: {
                current_page: Number(page),
                total_pages: Math.ceil(total / Number(limit)),
                total_records: total
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching predictions', error: error.message });
    }
};

exports.getPredictionById = async (req, res) => {
    try {
        const prediction = await Prediction.findById(req.params.id)
            .populate('stationId', 'name state district block village latitude longitude');
        if (!prediction) {
            return res.status(404).json({ message: 'Prediction not found' });
        }
        res.json(prediction);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching prediction', error: error.message });
    }
};

exports.getPredictionsByStation = async (req, res) => {
    try {
        const { stationId } = req.params;
        const { limit = 10 } = req.query;

        const predictions = await Prediction.find({ stationId, is_active: true })
            .sort({ prediction_date: -1 })
            .limit(Number(limit))
            .exec();

        res.json(predictions);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching station predictions', error: error.message });
    }
};

exports.getCriticalAlerts = async (req, res) => {
    try {
        const criticalPredictions = await Prediction.find({
            alert_level: { $in: ['CRITICAL', 'HIGH'] },
            is_active: true,
            prediction_date: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        })
        .populate('stationId', 'name state district')
        .sort({ days_until_crisis: 1 })
        .exec();

        res.json({
            total_alerts: criticalPredictions.length,
            alerts: criticalPredictions
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching critical alerts', error: error.message });
    }
};


exports.predictByLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({ message: "Latitude and longitude required" });
    }
    // Optionally fetch metainfo from nearest station, or just run ML
    // Construct your payload for the ML service
    const result = await callYourMLPrediction({
      latitude, longitude,
      // ...set other default or dummy values needed by your ML model!
    });
    res.json({ prediction: result });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

// Also export the utility function so the station controller can use it
exports.triggerPredictionAndSave = triggerPredictionAndSave;