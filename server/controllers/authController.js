const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { v4: uuidv4 } = require('uuid');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'udhcp_secure_jwt_secret_key_2024', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @desc    Register user
// @route   POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const {
      name, email, password, phone, role, aadhaarNumber,
      dateOfBirth, gender, address, bloodGroup, allergies,
      chronicConditions, emergencyContact, specialization,
      licenseNumber, department, assignedPHC
    } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    // Create user
    const user = await User.create({
      name, email, password, phone, role,
      aadhaarNumber, dateOfBirth, gender, address,
      assignedPHC: assignedPHC || 'PHC-Main'
    });

    // If patient, create patient record
    if (role === 'patient') {
      const uhid = 'UHID-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase();
      const qrToken = uuidv4();

      const patient = await Patient.create({
        userId: user._id,
        uhid,
        qrToken,
        bloodGroup: bloodGroup || 'Unknown',
        allergies: allergies || [],
        chronicConditions: chronicConditions || [],
        emergencyContact: emergencyContact || {},
        registeredPHC: assignedPHC || 'PHC-Main',
        riskFlags: {
          isChild: dateOfBirth ? (new Date().getFullYear() - new Date(dateOfBirth).getFullYear()) < 12 : false,
          isElderly: dateOfBirth ? (new Date().getFullYear() - new Date(dateOfBirth).getFullYear()) > 60 : false,
          isCritical: false
        }
      });

      user.linkedPatientId = patient._id;
      await user.save();
    }

    // If doctor, create doctor record
    if (role === 'doctor') {
      const doctor = await Doctor.create({
        userId: user._id,
        specialization: specialization || 'General Medicine',
        licenseNumber: licenseNumber || 'LIC-' + Date.now(),
        department: department || 'General',
        assignedPHC: assignedPHC || 'PHC-Main',
        availableSlots: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00' },
          { day: 'Tuesday', startTime: '09:00', endTime: '17:00' },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00' },
          { day: 'Thursday', startTime: '09:00', endTime: '17:00' },
          { day: 'Friday', startTime: '09:00', endTime: '17:00' },
          { day: 'Saturday', startTime: '09:00', endTime: '13:00' }
        ]
      });

      user.linkedDoctorId = doctor._id;
      await user.save();
    }

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        linkedPatientId: user.linkedPatientId,
        linkedDoctorId: user.linkedDoctorId
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Please provide email, password and role' });
    }

    const user = await User.findOne({ email, role }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials or role' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        assignedPHC: user.assignedPHC,
        linkedPatientId: user.linkedPatientId,
        linkedDoctorId: user.linkedDoctorId
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('linkedPatientId')
      .populate('linkedDoctorId');

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
