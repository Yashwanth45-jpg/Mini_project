require('dotenv').config();

const app = require('./src/app');
const ConnectToDb = require('./src/db/db');

console.log("Server created");

// Connect to MongoDB, then start the server
ConnectToDb()
  .then(() => {
    console.log('Connected to Db');
    // Now set up indexes and start listening
    const setupIndexes = require('./src/db/setupIndexes');
    return setupIndexes();
  })
  .then(() => {
    app.listen(3000, () => {
      console.log("Server running on port 3000");
    });
  })
  .catch(err => {
    console.error('Database connection failed:', err);
    process.exit(1);  // Exit if fail to connect
  });
