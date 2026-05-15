const Patient = require('../models/Patient');
const { generateQRCode } = require('../utils/qrGenerator');
const { analyzePatientRisk } = require('../utils/triageEngine');

exports.generateQR = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId).populate('userId', 'name');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    const qrImage = await generateQRCode(patient.qrToken);
    res.json({ success: true, qrImage, qrToken: patient.qrToken, patientName: patient.userId.name, uhid: patient.uhid });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.scanQR = async (req, res) => {
  try {
    const { qrToken } = req.body;
    const patient = await Patient.findOne({ qrToken }).populate('userId', 'name email phone dateOfBirth gender address');
    if (!patient) return res.status(404).json({ success: false, message: 'Invalid QR code' });
    const Visit = require('../models/Visit');
    const recentVisits = await Visit.find({ patientId: patient._id }).populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } }).sort({ visitDate: -1 }).limit(5);
    const triageAlerts = analyzePatientRisk(patient);
    res.json({ success: true, patient, recentVisits, triageAlerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
