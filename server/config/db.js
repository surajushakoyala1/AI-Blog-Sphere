import mongoose from 'mongoose';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

// Persist connection cache across serverless invocations
const globalCache = globalThis.__blogsphereMongoose || {
  promise: null,
  lastError: null,
};
globalThis.__blogsphereMongoose = globalCache;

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

export const getLastDbError = () => globalCache.lastError;

export const getDbStatus = () => {
  const state = mongoose.connection.readyState;
  return {
    state,
    status: READY_STATE_LABELS[state] || 'unknown',
    configured: isMongoUriConfigured(process.env.MONGODB_URI),
    host: state === 1 ? mongoose.connection.host : null,
    ...(state !== 1 && globalCache.lastError && { error: globalCache.lastError }),
  };
};

// Reuses the active Mongoose connection across serverless invocations
const connectDB = async () => {
  if (isDbConnected()) return true;

  const uri = process.env.MONGODB_URI;
  if (!isMongoUriConfigured(uri)) {
    globalCache.lastError = 'MONGODB_URI is missing or still uses placeholder values.';
    console.warn('⚠️  MONGODB_URI is not configured yet (skipping DB connection).');
    return false;
  }

  if (!globalCache.promise) {
    globalCache.lastError = null;
    globalCache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 20000,
        connectTimeoutMS: 20000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
        bufferCommands: false,
      })
      .then((conn) => {
        globalCache.lastError = null;
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        return true;
      })
      .catch((error) => {
        globalCache.promise = null;
        globalCache.lastError = error.message || 'MongoDB connection failed';
        console.error(`❌ MongoDB connection error: ${error.message}`);
        return false;
      });
  }

  return globalCache.promise;
};

export default connectDB;
