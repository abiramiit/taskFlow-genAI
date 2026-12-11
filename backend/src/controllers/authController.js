import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import { generateToken } from '../utils/generateToken.js';
import { isValidEmail } from '../utils/validators.js';

function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

/**
 * POST /api/auth/register
 */
export async function registerUser(req, res, next) {
  try {
    const { name, email, password } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return next(new AppError('Name must be at least 2 characters', 400));
    }
    if (!isValidEmail(email)) {
      return next(new AppError('Please provide a valid email address', 400));
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return next(new AppError('Password must be at least 6 characters', 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return next(new AppError('An account with this email already exists', 409));
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/auth/login
 */
export async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!isValidEmail(email) || !password || typeof password !== 'string') {
      return next(new AppError('Please provide a valid email and password', 400));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return next(new AppError('Invalid email or password', 401));
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/auth/me
 */
export async function getCurrentUser(req, res) {
  return res.status(200).json({
    success: true,
    user: formatUserResponse(req.user),
  });
}

/**
 * PUT /api/auth/me
 * Allows updating authenticated user's name or password from Profile/Settings.
 */
export async function updateCurrentUser(req, res, next) {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2) {
        return next(new AppError('Name must be at least 2 characters', 400));
      }
      user.name = name.trim();
    }

    if (newPassword !== undefined && newPassword !== '') {
      if (!currentPassword || typeof currentPassword !== 'string') {
        return next(new AppError('Current password is required to set a new password', 400));
      }
      const isMatch = await user.matchPassword(currentPassword);
      if (!isMatch) {
        return next(new AppError('Current password is incorrect', 401));
      }
      if (typeof newPassword !== 'string' || newPassword.length < 6) {
        return next(new AppError('New password must be at least 6 characters', 400));
      }
      user.password = newPassword;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: formatUserResponse(user),
    });
  } catch (error) {
    return next(error);
  }
}
