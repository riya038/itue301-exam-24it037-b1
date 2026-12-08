// fee rule: consultationFee, or 80% (rounded to nearest rupee) for video
const computeFee = (consultationFee, visitType) =>
  visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;

const generateAppointmentNo = () =>
  'MS' + Date.now() + Math.floor(1000 + Math.random() * 9000);

// "YYYY-MM-DD" -> Date at midnight UTC
const toUtcMidnight = (str) => new Date(`${str}T00:00:00.000Z`);

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = { computeFee, generateAppointmentNo, toUtcMidnight, asyncHandler, AppError };
