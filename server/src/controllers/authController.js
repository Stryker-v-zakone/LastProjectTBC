import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/token.js';

export const register = asyncHandler(async (req, res, next) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return next(
      new AppError('ამ ელ-ფოსტით მომხმარებელი უკვე რეგისტრირებულია', 409)
    );
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user._id);

  res.status(201).json({
    success: true,
    message: 'რეგისტრაცია წარმატებით დასრულდა',
    data: {
      token,
      user: user.toPublicJSON(),
    },
  });
});

export const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return next(new AppError('ელ-ფოსტა ან პაროლი არასწორია', 401));
  }

  const token = signToken(user._id);

  res.status(200).json({
    success: true,
    message: 'ავტორიზაცია წარმატებულია',
    data: {
      token,
      user: user.toPublicJSON(),
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toPublicJSON(),
    },
  });
});
