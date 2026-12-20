// Shared Express middleware.
const jwt = require('jsonwebtoken');
const config = require('./config');

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role, name: user.name }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

// Version 1.0 uses stateless JWTs: a token is valid until it expires.
// Logout only removes the token from the browser (see FYP-4 / FYP-13).
function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Please log in to continue' });
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: payload.sub, role: payload.role, name: payload.name };
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have access to this page' });
    }
    return next();
  };
}

function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Express 5 forwards errors thrown in async handlers here.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.code === 11000) {
    return res.status(409).json({ message: 'This email is already registered' });
  }
  const status = err.status || 500;
  const body = { message: status === 500 ? 'Something went wrong. Please try again.' : err.message };
  if (err.details) body.errors = err.details;
  if (status === 500 && process.env.NODE_ENV !== 'test') console.error(err);
  return res.status(status).json(body);
}

module.exports = { HttpError, signToken, requireAuth, requireRole, notFound, errorHandler };
