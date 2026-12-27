import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyToken } from '../utils/token.js';

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(
      new AppError('ავტორიზაცია აუცილებელია — გთხოვთ შეხვიდეთ სისტემაში', 401)
    );
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return next(new AppError('ტოკენი ვერ მოიძებნა', 401));
  }

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.id);
  if (!user) {
    return next(new AppError('მომხმარებელი აღარ არსებობს', 401));
  }

  req.user = user;
  next();
});
