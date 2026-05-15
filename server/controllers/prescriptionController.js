const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');
const Visit = require('../models/Visit');

// @desc    Create prescription - auto-pushes to pharmacy via Socket.IO
exports.createPrescription = async (req, res) => {
  try {
    const { visitId, patientId, doctorId, patientName, patientUHID, doctorName, medications, notes, phcName } = req.body;
    const prescription = await Prescription.create({
      visitId, patientId, doctorId, patientName, patientUHID, doctorName,
      medications: medications || [], notes: notes || '', status: 'pending', phcName: phcName || 'PHC-General'
    });
    // Link to visit
    if (visitId) {
      await Visit.findByIdAndUpdate(visitId, { $push: { prescriptions: prescription._id } });
    }
    // Auto-push to pharmacy via Socket.IO room for this PHC
    if (req.io) {
      const room = `pharmacy:${phcName || 'PHC-General'}`;
      req.io.to(room).emit('new-prescription', {
        prescriptionId: prescription._id,
        patientId, patientName, patientUHID, doctorName,
        medications, status: 'pending', createdAt: prescription.createdAt, phcName
      });
    }
    res.status(201).json({ success: true, prescription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get patient prescriptions
exports.getPatientPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find({ patientId: req.params.patientId }).sort({ createdAt: -1 });
    res.json({ success: true, count: prescriptions.length, prescriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all pending prescriptions (for pharmacy)
exports.getPendingPrescriptions = async (req, res) => {
  try {
    const { status, phcName } = req.query;
    let query = status ? { status } : { status: { $in: ['pending', 'partially-dispensed'] } };
    if (phcName) query.phcName = phcName;
    const prescriptions = await Prescription.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: prescriptions.length, prescriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Dispense prescription (pharmacy)
exports.dispensePrescription = async (req, res) => {
  try {
    const { status } = req.body;
    const prescription = await Prescription.findByIdAndUpdate(req.params.id, {
      status: status || 'dispensed',
      dispensedBy: req.user._id,
      dispensedAt: new Date()
    }, { new: true });
    if (!prescription) return res.status(404).json({ success: false, message: 'Prescription not found' });
    if (req.io) {
      const room = `pharmacy:${prescription.phcName || 'PHC-General'}`;
      req.io.to(room).emit('prescription-dispensed', { prescriptionId: prescription._id, status: prescription.status });
    }
    res.json({ success: true, prescription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
