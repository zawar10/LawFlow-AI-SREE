// Shared Express middleware.

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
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

module.exports = { HttpError, notFound, errorHandler };
