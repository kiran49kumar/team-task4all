require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.status(200).json({ message: 'API is up and running' });
});

function getMongoUri() {
  return process.env.MONGODB_URI || process.env.MONGO_URI;
}

async function connectDatabase() {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error('Missing MONGODB_URI (or MONGO_URI) in environment variables.');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

let server;

async function startServer() {
  try {
    await connectDatabase();

    server = app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
      console.log(`Mode: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);

  const closeServer = new Promise((resolve) => {
    if (!server) return resolve();
    server.close(resolve);
  });

  try {
    await closeServer;
    await mongoose.connection.close();
    console.log('Shutdown complete');
    process.exit(0);
  } catch (error) {
    console.error('Shutdown error:', error.message);
    process.exit(1);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
  process.exit(1);
});

startServer();
