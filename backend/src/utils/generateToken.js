import jwt from 'jsonwebtoken';
import env from '../config/env.js';

/**
 * Generate a signed JWT for the given user ID.
 */
export function generateToken(userId) {
  return jwt.sign({ id: userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}
