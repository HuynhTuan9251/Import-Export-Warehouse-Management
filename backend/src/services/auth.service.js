import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import env from '../config/env.js';

/**
 * Create a new user account.
 */
export const register = async ({ username, password, fullName, role }) => {
  const existing = await User.findOne({ username });
  if (existing) {
    const error = new Error('Username đã tồn tại');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ username, passwordHash, fullName, role });

  const token = generateToken(user);
  return { user, token };
};

/**
 * Authenticate user and return JWT token.
 */
export const login = async ({ username, password }) => {
  const user = await User.findOne({ username }).select('+passwordHash');
  if (!user) {
    const error = new Error('Tài khoản hoặc mật khẩu không đúng');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const error = new Error('Tài khoản hoặc mật khẩu không đúng');
    error.statusCode = 401;
    throw error;
  }

  const token = generateToken(user);
  return { user, token };
};

/**
 * Get current user profile.
 */
export const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error('User không tồn tại');
    error.statusCode = 404;
    throw error;
  }
  return user;
};

/**
 * Get all users (admin only).
 */
export const getAllUsers = async () => {
  return User.find().sort({ createdAt: -1 });
};

function generateToken(user) {
  return jwt.sign(
    { id: user._id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}
