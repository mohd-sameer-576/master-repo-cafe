import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export async function connectDatabase(uriOverride) {
  const uri = uriOverride || env.mongoUri;
  if (!uri) {
    throw new Error('MONGO_URI is not configured. Please set it in backend/.env.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    isConnected = true;
    if (env.nodeEnv !== 'test') {
      console.log('[DB] MongoDB connected');
    }
  });

  mongoose.connection.on('error', (err) => {
    isConnected = false;
    console.error('[DB] MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    if (env.nodeEnv !== 'test') {
      console.warn('[DB] MongoDB disconnected');
    }
  });

  await mongoose.connect(uri, {
    autoIndex: env.nodeEnv !== 'production',
    serverSelectionTimeoutMS: 10000,
  });

  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
}

export function getDatabaseHealth() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  const stateCode = mongoose.connection.readyState;
  return {
    connected: stateCode === 1 && isConnected,
    state: states[stateCode] || 'unknown',
  };
}
