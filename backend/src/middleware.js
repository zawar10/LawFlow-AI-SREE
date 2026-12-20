// Shared Express middleware.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('./config');
const { RevokedToken } = require('./models');

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Every token gets a unique id (jti) so that it can be revoked at logout (FYP-13).
function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role, name: user.name }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
    jwtid: crypto.randomUUID(),
  });
}

// FYP-13: a token is accepted only if it is valid, carries a jti and has not been revoked at logout.
async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Please log in to continue' });

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret);
  } catch (err) {
    return res.status(401).json({ message: 'Your session has expired. Please log in again.' });
  }
  // Tokens issued before FYP-13 have no jti and cannot be revoked, so they are refused.
  if (!payload.jti) return res.status(401).json({ message: 'Please log in again.' });
  if (await RevokedToken.exists({ jti: payload.jti })) {
    return res.status(401).json({ message: 'You have logged out. Please log in again.' });
  }

  req.user = { id: payload.sub, role: payload.role, name: payload.name, jti: payload.jti, exp: payload.exp };
  return next();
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
