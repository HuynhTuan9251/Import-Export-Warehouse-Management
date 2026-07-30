/**
 * Centralized error handling middleware.
 * Catches all errors thrown in route handlers and services.
 */
const errorHandler = (err, req, res, _next) => {
  console.error('❌ Error:', err.message);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: 'Lỗi validation', errors: messages });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue).join(', ');
    return res.status(409).json({ message: `Giá trị '${field}' đã tồn tại` });
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `ID không hợp lệ: ${err.value}` });
  }

  // Zod validation error
  if (err.name === 'ZodError') {
    const errors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return res.status(400).json({ message: 'Lỗi validation', errors });
  }

  // Custom application error with status code
  const statusCode = err.statusCode || 500;
  const message = err.statusCode ? err.message : 'Lỗi server nội bộ';

  res.status(statusCode).json({ message });
};

export default errorHandler;
