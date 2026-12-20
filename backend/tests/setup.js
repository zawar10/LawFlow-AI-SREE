// Test helpers: every test file uses its own database on the local MongoDB.
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../src/db');

process.env.NODE_ENV = 'test';
const BASE = process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017';

async function startDB(name) {
  await connectDB(`${BASE}/lawflow_test_${name}`);
  await mongoose.connection.db.dropDatabase();
  // Rebuild indexes (e.g. unique email) after the drop. Some MongoDB-compatible servers used for local
  // testing (e.g. FerretDB) do not implement TTL indexes; the TTL index only cleans up expired
  // RevokedToken entries, so the tests can run without it.
  await Promise.all(
    Object.values(mongoose.models).map((m) =>
      m.createIndexes().catch((err) => {
        if (!/expireAfterSeconds/.test(err.message)) throw err;
      })
    )
  );
}

async function clearDB() {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
}

async function stopDB() {
  await mongoose.connection.db.dropDatabase();
  await disconnectDB();
}

module.exports = { startDB, clearDB, stopDB };
