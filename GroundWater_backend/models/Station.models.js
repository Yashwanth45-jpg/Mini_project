const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  state: { type: String, required: true },
  district: {type: String, required: true},
  block: {type : String, required: true},
  village: {type: String, required: true},
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  latestLevel: { type: Number, required: true },
  lastUpdated: { type: Date, default: Date.now },
  temperature: { type: Number, required: false },        // <-- ADD
  rainfall: { type: Number, required: false },           // <-- ADD
  ph: { type: Number, required: false },                 // <-- ADD
  dissolved_oxygen: { type: Number, required: false }    // <-- ADD
});


const Station = mongoose.model('Station', stationSchema);

module.exports = Station;
