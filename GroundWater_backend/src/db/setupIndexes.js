const mongoose = require('mongoose');

async function setupIndexes() {
    try {
        const db = mongoose.connection.db;
        
        // Create indexes for predictions collection
        await db.collection('predictions').createIndex({ "village_name": 1, "prediction_date": -1 });
        await db.collection('predictions').createIndex({ "alert_level": 1, "prediction_date": -1 });
        await db.collection('predictions').createIndex({ "stationId": 1, "prediction_date": -1 });
        await db.collection('predictions').createIndex({ "input_parameters.current_water_level": 1 });
        
        console.log('Database indexes created successfully');
    } catch (error) {
        console.error('Error creating indexes:', error);
    }
}

module.exports = setupIndexes;
