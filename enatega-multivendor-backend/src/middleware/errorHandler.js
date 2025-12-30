// Custom error class
class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error codes
const ErrorCodes = {
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  DUPLICATE_ERROR: 'DUPLICATE_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  BAD_REQUEST: 'BAD_REQUEST'
};

// Format GraphQL errors
const formatError = (error) => {
  // Log error for debugging
  console.error('GraphQL Error:', {
    message: error.message,
    path: error.path,
    extensions: error.extensions
  });

  // Don't expose internal errors in production
  if (process.env.NODE_ENV === 'production' && !error.extensions?.code) {
    return {
      message: 'An unexpected error occurred',
      extensions: {
        code: ErrorCodes.INTERNAL_ERROR
      }
    };
  }

  return {
    message: error.message,
    path: error.path,
    extensions: {
      code: error.extensions?.code || ErrorCodes.INTERNAL_ERROR,
      ...error.extensions
    }
  };
};

// Express error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      code: err.code || ErrorCodes.INTERNAL_ERROR,
      ...(process.env.NODE_ENV !== 'production' && { stack: err.stack })
    }
  });
};

// Async handler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = {
  AppError,
  ErrorCodes,
  formatError,
  errorHandler,
  asyncHandler
};
