
const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
    // Station/Location Info
    stationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Station',
        required: true
    },
    village_name: {
        type: String,
        required: true
    },
    latitude: {
        type: Number,
        required: false
    },
    longitude: {
        type: Number,
        required: false
    },
    
    // Input Parameters
    input_parameters: {
        temperature: { type: Number, required: true },
        rainfall: { type: Number, required: true },
        ph: { type: Number, required: true },
        dissolved_oxygen: { type: Number, required: true },
        current_water_level: { type: Number, required: true }
    },
    
    // ML Prediction Results
    days_until_crisis: {
        type: Number,
        default: null
    },
    crisis_message: {
        type: String,
        required: true
    },
    alert_level: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
        required: true
    },
    confidence_score: {
        type: Number,
        required: true,
        min: 0,
        max: 1
    },
    
    // Recommendations and Forecast
    recommendations: [{
        type: String
    }],
    forecast_7_days: [{
        type: Number
    }],
    
    // Model Information
    model_info: {
        type: {
            type: String,
            required: true
        },
        accuracy: {
            type: String,
            required: true
        },
        mae: {
            type: String,
            required: true
        }
    },
    
    // Metadata
    prediction_date: {
        type: Date,
        default: Date.now
    },
    is_active: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true // Adds createdAt and updatedAt
});

// Indexes for better query performance
predictionSchema.index({ village_name: 1, prediction_date: -1 });
predictionSchema.index({ alert_level: 1, prediction_date: -1 });
predictionSchema.index({ stationId: 1, prediction_date: -1 });
predictionSchema.index({ 'input_parameters.current_water_level': 1 });

const Prediction = mongoose.model('Prediction', predictionSchema);
module.exports = Prediction;
