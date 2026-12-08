const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../utils/constants');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errors = [];

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) errors.push('doctorId must be a valid id');

  const validFormat = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const parsed = validFormat ? new Date(`${date}T00:00:00.000Z`) : null;
  if (!parsed || isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    errors.push('date must be a valid date (YYYY-MM-DD)');
  } else {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (parsed < today) errors.push('date cannot be in the past');
  }

  if (!TIME_SLOTS.includes(timeSlot)) errors.push(`timeSlot must be one of: ${TIME_SLOTS.join(', ')}`);
  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    errors.push(`visitType must be one of: ${VISIT_TYPES.join(', ')}`);
  }

  if (errors.length) return res.status(400).json({ success: false, message: errors.join('; '), errors });
  next();
};
