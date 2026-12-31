const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const Session = require('../models/auth/Session');

const COOKIE_NAME = 'farmer_token';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function createSessionAndToken(user, req) {
  const expiresAt = new Date(Date.now() + SEVEN_DAYS_MS);
  const session = await Session.create({
    userId: user._id,
    tokenHash: crypto.randomBytes(32).toString('hex'), // replaced below
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
    expiresAt
  });

  const token = jwt.sign(
    { sub: user._id.toString(), sid: session._id.toString(), role: user.role },
    process.env.JWT_SECRET || 'development-only-secret-change-me',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  session.tokenHash = hashToken(token);
  await session.save();
  return token;
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SEVEN_DAYS_MS,
    path: '/'
  });
}

function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
  });
}

module.exports = { COOKIE_NAME, hashToken, createSessionAndToken, setAuthCookie, clearAuthCookie };
