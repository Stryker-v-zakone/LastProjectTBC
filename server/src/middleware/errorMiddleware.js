import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

export function notFoundHandler(req, res, next) {
  next(new AppError(`მარშრუტი ვერ მოიძებნა: ${req.method} ${req.originalUrl}`, 404));
}

export function globalErrorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'სერვერის შიდა შეცდომა';
  let details = err.details || null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `არასწორი იდენტიფიკატორი: ${err.value}`;
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message =
      field === 'email'
        ? 'ამ ელ-ფოსტით მომხმარებელი უკვე რეგისტრირებულია'
        : 'ასეთი ჩანაწერი უკვე არსებობს';
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = details[0]?.message || 'მონაცემების ვალიდაციის შეცდომა';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'არასწორი ავტორიზაციის ტოკენი';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'სესიის ვადა ამოიწურა — გთხოვთ თავიდან შეხვიდეთ';
  }

  if (env.nodeEnv !== 'production' && statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.nodeEnv === 'development' && statusCode >= 500
      ? { stack: err.stack }
      : {}),
  });
}
