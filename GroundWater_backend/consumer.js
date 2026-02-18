const queue = require('./producer.js');
const mongoose = require('mongoose');
const { triggerPredictionAndSave } = require('./controllers/prediction.controller');

// Connect to MongoDB (update URI if needed!)
require('dotenv').config();
const dbUri = process.env.MONGO_URI;

mongoose.connect(dbUri, { useNewUrlParser: true, useUnifiedTopology: true });

async function runConsumer() {
    console.log('Queue length:', queue.length);
  while (true) {
    if (queue.length > 0) {
      const data = queue.shift();
      console.log('Consumed:', data);
      try {
        await triggerPredictionAndSave(data);
        console.log('Prediction saved for:', data._id.toString());
      } catch (e) {
        console.error('Error during prediction:', e);
      }
    } else {
      await new Promise(res => setTimeout(res, 1000));
    }
  }
}

mongoose.connection.once('open', () => {
  runConsumer();
});
