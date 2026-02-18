const mongoose = require('mongoose');
require('dotenv').config();

function ConnectToDb() {
    // Return the promise so server.js can chain .then()
    return mongoose.connect(process.env.MONGO_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true
    });
}

module.exports = ConnectToDb;
