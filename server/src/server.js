require('dotenv').config();

const app = require('./app');
const { waitForDatabases } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await waitForDatabases();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB. Is MongoDB running?');
    console.error(error.message);
    process.exit(1);
  }
}

start();
