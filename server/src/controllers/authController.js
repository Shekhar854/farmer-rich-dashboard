const bcrypt = require('bcryptjs');
const User = require('../models/auth/User');
const Farm = require('../models/farm/Farm');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { createSessionAndToken, setAuthCookie, clearAuthCookie } = require('../utils/token');
const { ensureDemoData, DEMO_PHONE, DEMO_NAME } = require('../services/demoSeedService');

const register = asyncHandler(async (req, res) => {
  const { name, phone, email, password, village, district, state, totalLandAcres } = req.body;

  const existing = await User.findOne({ $or: [{ phone }, ...(email ? [{ email }] : [])] });
  if (existing) throw new ApiError(409, 'Phone or email already registered. Please login.');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, phone, email: email || undefined, passwordHash });

  await Farm.create({
    ownerId: user._id,
    village,
    district,
    state: state || 'Uttar Pradesh',
    totalLandAcres: Number(totalLandAcres || 0)
  });

  await ensureDemoData(user);

  const token = await createSessionAndToken(user, req);
  setAuthCookie(res, token);

  res.status(201).json({ success: true, message: 'Account created. Welcome!', user: user.toSafeJSON() });
});

const login = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;
  let user = await User.findOne({ phone }).select('+passwordHash');

  // The prefilled demo account creates itself on first login, with
  // Ramesh kisan's demo data, so the live demo always works.
  if (!user && phone === DEMO_PHONE && password === 'demo123') {
    user = await User.create({
      name: DEMO_NAME,
      phone: DEMO_PHONE,
      passwordHash: await bcrypt.hash(password, 12)
    });
  }

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Wrong phone number or password.');
  }
  if (!user.isActive) throw new ApiError(403, 'This account is inactive.');

  user.lastLoginAt = new Date();
  await user.save();

  await ensureDemoData(user);

  const token = await createSessionAndToken(user, req);
  setAuthCookie(res, token);

  res.json({ success: true, message: 'Login successful.', user: user.toSafeJSON() });
});

const logout = asyncHandler(async (req, res) => {
  req.session.revokedAt = new Date();
  await req.session.save();
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out successfully.' });
});

const me = asyncHandler(async (req, res) => {
  const farm = await Farm.findOne({ ownerId: req.user._id });
  res.json({ success: true, user: req.user.toSafeJSON(), farm });
});

module.exports = { register, login, logout, me };
