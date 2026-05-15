const Patient = require('../models/Patient');
const User = require('../models/User');
const Visit = require('../models/Visit');
const { analyzePatientRisk } = require('../utils/triageEngine');

// @desc    Get patient by ID (full record)
// @route   GET /api/patients/:id
exports.getPatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('userId', 'name email phone dateOfBirth gender address')
      .populate('visitHistory');

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    res.json({ success: true, patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
exports.updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('userId', 'name email phone dateOfBirth gender address');

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    res.json({ success: true, patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get patient full medical history
// @route   GET /api/patients/:id/history
exports.getPatientHistory = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('userId', 'name email phone dateOfBirth gender address');

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const visits = await Visit.find({ patientId: patient._id })
      .populate('doctorId')
      .populate('prescriptions')
      .sort({ visitDate: -1 });

    res.json({
      success: true,
      patient,
      visits,
      triageAlerts: analyzePatientRisk(patient)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get patient by QR token
// @route   GET /api/patients/qr/:qrToken
exports.getPatientByQR = async (req, res) => {
  try {
    const patient = await Patient.findOne({ qrToken: req.params.qrToken })
      .populate('userId', 'name email phone dateOfBirth gender address');

    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found for this QR code' });
    }

    const visits = await Visit.find({ patientId: patient._id })
      .populate('doctorId')
      .sort({ visitDate: -1 })
      .limit(5);

    const triageAlerts = analyzePatientRisk(patient);

    res.json({
      success: true,
      patient,
      recentVisits: visits,
      triageAlerts
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all patients
// @route   GET /api/patients
exports.getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate('userId', 'name email phone dateOfBirth gender address')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: patients.length, patients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
