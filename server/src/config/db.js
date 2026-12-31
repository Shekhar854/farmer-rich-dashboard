const mongoose = require('mongoose');

/**
 * Separate database connections.
 *
 * Why separate databases?
 * - auth_db: identity/security data (users + sessions)
 * - farm_db: one farmer's private operational data
 * - market_db: shared market data that can scale independently
 *
 * In local development all three can live on one MongoDB server.
 * In production each URI can point to a different cluster.
 */
const connections = {};

function createConnection(name, uri) {
  const connection = mongoose.createConnection(uri, {
    serverSelectionTimeoutMS: 5000
  });

  connection.on('connected', () => console.log(`MongoDB connected: ${name}`));
  connection.on('error', (error) => console.error(`MongoDB error (${name}):`, error.message));
  connection.on('disconnected', () => console.warn(`MongoDB disconnected: ${name}`));

  connections[name] = connection;
  return connection;
}

const authConnection = createConnection(
  'auth_db',
  process.env.AUTH_DB_URI || 'mongodb://127.0.0.1:27017/farmer_auth_db'
);

const farmConnection = createConnection(
  'farm_db',
  process.env.FARM_DB_URI || 'mongodb://127.0.0.1:27017/farmer_farm_db'
);

const marketConnection = createConnection(
  'market_db',
  process.env.MARKET_DB_URI || 'mongodb://127.0.0.1:27017/farmer_market_db'
);

async function waitForDatabases() {
  await Promise.all(Object.values(connections).map((connection) => connection.asPromise()));
}

module.exports = {
  authConnection,
  farmConnection,
  marketConnection,
  waitForDatabases
};
