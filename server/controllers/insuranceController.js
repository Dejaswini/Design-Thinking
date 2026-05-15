const InsuranceScheme = require('../models/InsuranceScheme');
const Patient = require('../models/Patient');

exports.getSchemes = async (req, res) => {
  try {
    const schemes = await InsuranceScheme.find({ isActive: true });
    res.json({ success: true, schemes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getEligibleSchemes = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId).populate('userId', 'address dateOfBirth');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    const schemes = await InsuranceScheme.find({ isActive: true });
    // Simple eligibility check based on state
    const state = patient.userId?.address?.state || '';
    const eligible = schemes.filter(s => s.validStates.length === 0 || s.validStates.includes(state));
    res.json({ success: true, eligible, insuranceDetails: patient.insuranceDetails });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createScheme = async (req, res) => {
  try {
    const scheme = await InsuranceScheme.create(req.body);
    res.status(201).json({ success: true, scheme });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
