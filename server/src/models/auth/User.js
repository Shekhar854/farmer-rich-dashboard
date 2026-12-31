const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { authConnection } = require('../../config/db');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    phone: { type: String, required: true, unique: true, trim: true, match: /^[6-9]\d{9}$/ },
    email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['farmer', 'admin'], default: 'farmer' },
    language: { type: String, enum: ['hi', 'en'], default: 'hi' },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date }
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    name: this.name,
    phone: this.phone,
    email: this.email,
    role: this.role,
    language: this.language,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt
  };
};

module.exports = authConnection.model('User', userSchema);
