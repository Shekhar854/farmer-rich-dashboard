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
    // Serverless cold starts + Atlas TLS handshake can take a while;
    // a short timeout here makes the first query fail in production.
    serverSelectionTimeoutMS: 30000,
    connectTimeoutMS: 30000,
    family: 4,
    maxPoolSize: 5
  });

  connection.on('connected', () => console.log(`MongoDB connected: ${name}`));
  connection.on('error', (error) => console.error(`MongoDB error (${name}):`, error.message));
  connection.on('disconnected', () => console.warn(`MongoDB disconnected: ${name}`));

  connections[name] = connection;
  return connection;
}

// One Atlas cluster can host all three databases: set MONGODB_URI to the
// cluster connection string and the database name is swapped per connection.
// Individual AUTH_DB_URI / FARM_DB_URI / MARKET_DB_URI still win when set.
function uriFor(dbName, specific) {
  if (specific) return specific;
  const base = process.env.MONGODB_URI;
  if (base) {
    const [beforeQuery, query] = base.split('?');
    const trimmed = beforeQuery.replace(/\/+$/, '');
    const withDb = /mongodb(\+srv)?:\/\/[^/]+\/[^/]+$/.test(trimmed)
      ? trimmed.replace(/\/[^/]+$/, '/' + dbName)
      : trimmed + '/' + dbName;
    return query ? withDb + '?' + query : withDb;
  }
  return 'mongodb://127.0.0.1:27017/' + dbName;
}

const authConnection = createConnection('auth_db', uriFor('farmer_auth_db', process.env.AUTH_DB_URI));
const farmConnection = createConnection('farm_db', uriFor('farmer_farm_db', process.env.FARM_DB_URI));
const marketConnection = createConnection('market_db', uriFor('farmer_market_db', process.env.MARKET_DB_URI));

async function waitForDatabases() {
  await Promise.all(Object.values(connections).map((connection) => connection.asPromise()));
}

module.exports = {
  authConnection,
  farmConnection,
  marketConnection,
  waitForDatabases
};
