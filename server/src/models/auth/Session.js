const mongoose = require('mongoose');
const { authConnection } = require('../../config/db');

/**
 * A session row makes logout real: deleting/revoking this row invalidates
 * the JWT even if a copy of the token still exists somewhere.
 * Only a SHA-256 hash of the token is stored, never the raw token.
 */
const sessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    userAgent: { type: String, maxlength: 300 },
    ipAddress: { type: String, maxlength: 80 },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
    revokedAt: { type: Date }
  },
  { timestamps: true }
);

module.exports = authConnection.model('Session', sessionSchema);
