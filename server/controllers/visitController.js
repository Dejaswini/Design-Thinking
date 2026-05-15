const Visit = require('../models/Visit');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

exports.createVisit = async (req, res) => {
  try {
    const { patientId, doctorId, appointmentId, phcName, vitals, symptoms, diagnosis, notes, consentForRecording, followUpDate } = req.body;
    const visit = await Visit.create({
      patientId, doctorId, appointmentId, phcName: phcName || 'PHC-Main',
      vitals: vitals || {}, symptoms: symptoms || [], diagnosis: diagnosis || [],
      notes: notes || '', consentForRecording: consentForRecording || false,
      visitDate: new Date(), followUpDate
    });
    await Patient.findByIdAndUpdate(patientId, { $push: { visitHistory: visit._id } });
    if (appointmentId) await Appointment.findByIdAndUpdate(appointmentId, { status: 'completed' });
    res.status(201).json({ success: true, visit });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getVisit = async (req, res) => {
  try {
    const visit = await Visit.findById(req.params.id)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email phone dateOfBirth gender' } })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
      .populate('prescriptions');
    if (!visit) return res.status(404).json({ success: false, message: 'Visit not found' });
    res.json({ success: true, visit });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateVisit = async (req, res) => {
  try {
    const visit = await Visit.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!visit) return res.status(404).json({ success: false, message: 'Visit not found' });
    res.json({ success: true, visit });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPatientVisits = async (req, res) => {
  try {
    const visits = await Visit.find({ patientId: req.params.patientId })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } })
      .populate('prescriptions').sort({ visitDate: -1 });
    res.json({ success: true, count: visits.length, visits });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPrefillData = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.patientId)
      .populate('userId', 'name email phone dateOfBirth gender address');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    const lastVisit = await Visit.findOne({ patientId: patient._id }).sort({ visitDate: -1 });
    res.json({
      success: true,
      prefillData: {
        patientInfo: { name: patient.userId.name, dateOfBirth: patient.userId.dateOfBirth, gender: patient.userId.gender, phone: patient.userId.phone, uhid: patient.uhid, bloodGroup: patient.bloodGroup },
        existingConditions: patient.chronicConditions,
        currentMedications: patient.currentMedications,
        allergies: patient.allergies,
        riskFlags: patient.riskFlags,
        lastVisitVitals: lastVisit ? lastVisit.vitals : null
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
