// Test helpers: every test file uses its own database on the local MongoDB.
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../src/db');

process.env.NODE_ENV = 'test';
const BASE = process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017';

async function startDB(name) {
  await connectDB(`${BASE}/lawflow_test_${name}`);
  await mongoose.connection.db.dropDatabase();
  // Rebuild indexes (e.g. unique email) after the drop.
  await Promise.all(Object.values(mongoose.models).map((m) => m.createIndexes()));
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
