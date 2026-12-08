const Doctor = require('../models/Doctor');
const cache = require('../cache/cache');
const { asyncHandler, AppError } = require('../utils/helpers');

const CACHE_KEY = 'doctors:all';

exports.listDoctors = asyncHandler(async (req, res) => {
  const cached = cache.get(CACHE_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({ success: true, data: cached });
  }
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  cache.set(CACHE_KEY, doctors);
  res.set('X-Cache', 'MISS');
  res.status(200).json({ success: true, data: doctors });
});

exports.toggleAvailability = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw new AppError(404, 'Doctor not found');
  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();
  cache.del(CACHE_KEY); // next GET will be a MISS
  res.status(200).json({ success: true, data: doctor });
});
