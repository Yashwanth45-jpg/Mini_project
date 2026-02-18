const mongoose = require('mongoose');
const Station = require('./models/Station.models');
require('dotenv').config();
// Connect to MongoDB (update URI if needed!)
const dbUri = process.env.MONGO_URI; // <-- update if not "your_db_name"
mongoose.connect(dbUri);

const queue = []


function generateSensorData(station) {
    console.log(station.id)
  return {
    _id: station.id,
    village: station.village || `SimVillage_${Math.floor(Math.random() * 10)}`,
    temperature: 25 + Math.random() * 10,
    rainfall: 20 + Math.random() * 40,
    ph: 6.5 + Math.random(),
    dissolved_oxygen: 6 + Math.random() * 2,
    latestLevel: 1 + Math.random() * 4,
    latitude: station.latitude || 23 + Math.random(),
    longitude: station.longitude || 77 + Math.random(),
    name: station.name,
  };
}

async function startProducing() {
  const stations = await Station.find({});
  console.log(`Found ${stations.length} stations for simulation.`);
  setInterval(() => {
    stations.forEach(station => {
      const data = generateSensorData(station);
      queue.push(data);
      console.log('Produced for station', station._id.toString());
    });
  }, 2000);
}

mongoose.connection.once('open', () => {
  startProducing();
});

module.exports = queue;