const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongod;

const connect = async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  process.env.MONGODB_URI_TEST = uri;
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-secret-key-at-least-32-chars-long';
  process.env.JWT_EXPIRES_IN = '1d';
  process.env.GEMINI_API_KEY = ''; // Disabled for tests
  await mongoose.connect(uri);
};

const disconnect = async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  if (mongod) await mongod.stop();
};

const clearDatabase = async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
};

module.exports = { connect, disconnect, clearDatabase };
