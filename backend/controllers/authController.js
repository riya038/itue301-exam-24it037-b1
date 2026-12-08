const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler, AppError } = require('../utils/helpers');

const safeUser = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (!password || String(password).length < 6) throw new AppError(400, 'Password must be at least 6 characters');
  const hash = await bcrypt.hash(String(password), 10);
  // role is ALWAYS patient; any role sent by the client is ignored
  const user = await User.create({ name, email, password: hash, phone, role: 'patient' });
  res.status(201).json({ success: true, data: safeUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) throw new AppError(400, 'Email and password are required');
  const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
  const ok = user && (await bcrypt.compare(String(password), user.password));
  if (!ok) throw new AppError(401, 'Invalid email or password');
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.status(200).json({ success: true, token, user: safeUser(user) });
});
