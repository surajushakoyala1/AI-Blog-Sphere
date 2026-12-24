import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export const isMongoUriConfigured = (uri) => {
  if (!uri || typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed) return false;
  if (
    trimmed.includes('<username>') ||
    trimmed.includes('<password>') ||
    trimmed.includes('<cluster>')
  ) {
    return false;
  }
  return true;
};

export const isDbConnected = () => mongoose.connection.readyState === 1;

export const getDbStatus = () => {
  const state = mongoose.connection.readyState;
  return {
    state,
    status: READY_STATE_LABELS[state] || 'unknown',
    configured: isMongoUriConfigured(process.env.MONGODB_URI),
    host: state === 1 ? mongoose.connection.host : null,
  };
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!isMongoUriConfigured(uri)) {
    console.warn('⚠️  MONGODB_URI is not configured yet in server/.env (skipping DB connection).');
    return false;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.error('⚠️  Server will remain online; DB-backed routes will return 503 until connected.');
    return false;
  }
};

export default connectDB;
