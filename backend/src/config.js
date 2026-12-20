require('dotenv').config({ quiet: true });
const path = require('path');

// One place for every setting the API reads from the environment.
module.exports = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lawflow',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  uploadDir: process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads'),
  maxUploadBytes: 5 * 1024 * 1024,
  // FYP-14: the separately deployed NLP service
  mlServiceUrl: (process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, ''),
  mlTimeoutMs: Number(process.env.ML_TIMEOUT_MS) || 3000,
  mlConfidenceThreshold: Number(process.env.ML_CONFIDENCE_THRESHOLD) || 0.5,
};
