const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const { STATUS_FLOW } = require('../utils/constants');
const { computeFee, generateAppointmentNo, toUtcMidnight, asyncHandler, AppError } = require('../utils/helpers');

exports.createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, timeSlot } = req.body;
  const visitType = req.body.visitType || 'in-person';

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) throw new AppError(400, 'Doctor does not exist or is not available');

  const day = toUtcMidnight(date);
  const clash = await Appointment.findOne({ doctorId, date: day, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) throw new AppError(409, 'This time slot is already booked for the selected doctor');

  const appointment = await Appointment.create({
    appointmentNo: generateAppointmentNo(),
    patientId: req.user.id,
    doctorId,
    date: day,
    timeSlot,
    visitType,
    fee: computeFee(doctor.consultationFee, visitType), // client-sent fee is ignored
  });

  // fire-and-forget: the response does not wait for the reminder
  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name,
    date: date,
    timeSlot,
  });

  res.status(201).json({ success: true, data: appointment });
});

exports.myAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
  res.status(200).json({ success: true, data: appointments });
});

exports.cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new AppError(404, 'Appointment not found');
  if (String(appointment.patientId) !== String(req.user.id)) {
    throw new AppError(403, 'You can only cancel your own appointment');
  }
  if (appointment.status !== 'booked') throw new AppError(400, 'Only appointments with status "booked" can be cancelled');
  appointment.status = 'cancelled';
  await appointment.save();
  res.status(200).json({ success: true, data: appointment });
});

exports.advanceStatus = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new AppError(404, 'Appointment not found');

  const current = STATUS_FLOW.indexOf(appointment.status);
  if (current === -1) throw new AppError(400, `Cannot move an appointment that is ${appointment.status}`);
  if (current === STATUS_FLOW.length - 1) throw new AppError(400, 'Appointment is already completed');

  const next = STATUS_FLOW[current + 1];
  // if client sends a target status it must be exactly the next one (no skipping / going back)
  if (req.body && req.body.status && req.body.status !== next) {
    throw new AppError(400, `Invalid transition: ${appointment.status} -> ${req.body.status}. Next allowed: ${next}`);
  }
  appointment.status = next;
  await appointment.save();
  res.status(200).json({ success: true, data: appointment });
});
