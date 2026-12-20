const mongoose = require("mongoose");

async function connectDB(uri, dbName) {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
