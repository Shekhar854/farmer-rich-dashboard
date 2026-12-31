const jwt = require('jsonwebtoken');
const User = require('../models/auth/User');
const Session = require('../models/auth/Session');
const ApiError = require('../utils/ApiError');
const { COOKIE_NAME, hashToken } = require('../utils/token');

/**
 * Authentication wall.
 * Every protected API route runs this middleware first.
 * It verifies: JWT signature + expiry + live (not revoked) DB session + active user.
 */
async function protect(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME] ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.slice(7)
        : null);

    if (!token) throw new ApiError(401, 'Please login first. / Pehle login karein.');

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'development-only-secret-change-me'
    );

    const session = await Session.findOne({
      _id: decoded.sid,
      userId: decoded.sub,
      tokenHash: hashToken(token),
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() }
    });

    if (!session) throw new ApiError(401, 'Session expired. Please login again.');

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) throw new ApiError(401, 'User not found or inactive.');

    req.user = user;
    req.session = session;
    req.token = token;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Invalid or expired login. Please login again.'));
    }
    return next(error);
  }
}

module.exports = { protect };
