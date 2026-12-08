require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Doctor.deleteMany({});
  await Doctor.insertMany([
    { name: 'Dr. Anjali Mehta', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
    { name: 'Dr. Rohan Shah', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Priya Patel', specialization: 'Pediatrics', consultationFee: 600, isAvailable: true },
    { name: 'Dr. Kiran Desai', specialization: 'Orthopedics', consultationFee: 700, isAvailable: false },
  ]);

  // doctor login account (role set directly, register endpoint cannot create it)
  await User.deleteOne({ email: 'doctor@medislot.com' });
  await User.create({
    name: 'Dr. Login Account',
    email: 'doctor@medislot.com',
    password: await bcrypt.hash('Doctor@123', 10),
    phone: '9999999999',
    role: 'doctor',
  });

  console.log('Seeded 4 doctors (1 unavailable) + doctor user: doctor@medislot.com / Doctor@123');
  await mongoose.disconnect();
})();
