import 'dotenv/config';
import jwt from 'jsonwebtoken';

export function getAccessTokenSecret(): string {
  const secret = process.env.JWT_ACCESS_SECRET;
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_ACCESS_SECRET must contain at least 32 bytes');
  }
  return secret;
}

export function generateAccessToken(userId: number): string {
  return jwt.sign({}, getAccessTokenSecret(), {
    algorithm: 'HS256',
    subject: String(userId),
    expiresIn: '15m',
  });
}
