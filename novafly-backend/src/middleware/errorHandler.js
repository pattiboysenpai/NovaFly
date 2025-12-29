const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
  }

  if (err.name === 'UnauthorizedError') {
    statusCode = 401;
    message = 'Unauthorized';
  }

  if (err.code === '23505') {
    statusCode = 409;
    message = 'Duplicate entry. Resource already exists.';
    if (err.detail) {
      message = err.detail;
    }
  }

  if (err.code === '23503') {
    statusCode = 400;
    message = 'Invalid reference. Related resource not found.';
  }

  if (err.code === '23502') {
    statusCode = 400;
    message = 'Required field missing.';
  }

  if (err.code === '22P02') {
    statusCode = 400;
    message = 'Invalid data format.';
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    error: process.env.NODE_ENV === 'development' ? {
      stack: err.stack,
      code: err.code,
      detail: err.detail
    } : undefined
  });
};

const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
};

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFound,
  asyncHandler
};
