// src/controllers/station.controller.js

const Station = require('../models/Station.models');
const mongoose = require('mongoose');

// Correctly import the prediction trigger from your new prediction controller
const { triggerPredictionAndSave } = require('./prediction.controller');

// ✅ NEW HELPER FUNCTION to avoid repeating code and fix bugs
function prepareStationForPrediction(stationDoc, body = {}) {
    // Start with the station's data, then allow overrides from the request body
    const data = { ...stationDoc.toObject(), ...body };
    
    // Ensure sensor values have defaults if they are still missing
    return {
        ...data,
        temperature: data.temperature ?? 30,
        rainfall: data.rainfall ?? 40,
        ph: data.ph ?? 7,
        dissolved_oxygen: data.dissolved_oxygen ?? 8
    };
}

// ====== STATION CRUD ======

exports.getAllStations = async (req, res) => {
    try {
        const stations = await Station.find();
        if (!stations.length) {
            return res.status(404).json({ message: 'No stations found.' });
        }
        res.json(stations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getStationById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid station ID format.' });
        }
        const station = await Station.findById(id);
        if (!station) {
            return res.status(404).json({ message: 'Station not found.' });
        }
        res.json(station);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching station: ' + error.message });
    }
};

exports.createStation = async (req, res) => {
    try {
        const newStation = new Station(req.body);
        const savedStation = await newStation.save();

        // Use the new helper to prepare data for prediction
        const stationForPrediction = prepareStationForPrediction(savedStation, req.body);
        await triggerPredictionAndSave(stationForPrediction);

        res.status(201).json(savedStation);
    } catch (error) {
        res.status(500).json({ message: 'Error creating station.', error: error.message });
    }
};

exports.createBulkStations = async (req, res) => {
    try {
        if (!Array.isArray(req.body) || !req.body.length) {
            return res.status(400).json({ message: 'Request body must be a non-empty array.' });
        }
        const createdStations = await Station.insertMany(req.body);
        
        // Use Promise.all with the helper function for each new station
        await Promise.all(createdStations.map(station => {
            const stationForPrediction = prepareStationForPrediction(station);
            return triggerPredictionAndSave(stationForPrediction);
        }));

        res.status(201).json({
            message: `Inserted ${createdStations.length} stations.`,
            data: createdStations
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateStation = async (req, res) => {
    try {
        const updatedStation = await Station.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedStation) {
            return res.status(404).json({ message: 'Station not found.' });
        }

        // ✅ BUG FIX: Use the helper to correctly merge existing data with new data
        const stationForPrediction = prepareStationForPrediction(updatedStation, req.body);
        await triggerPredictionAndSave(stationForPrediction);

        res.json(updatedStation);
    } catch (error) {
        res.status(500).json({ message: 'Error updating station.', error: error.message });
    }
};

exports.deleteStation = async (req, res) => {
    try {
        const deletedStation = await Station.findByIdAndDelete(req.params.id);
        if (!deletedStation) {
            return res.status(404).json({ message: 'Station not found.' });
        }
        res.json({ message: 'Station successfully deleted.', id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting station.', error: error.message });
    }
};