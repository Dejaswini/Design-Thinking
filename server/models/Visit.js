const mongoose = require('mongoose');

const visitSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  phcName: {
    type: String,
    default: 'PHC-Main'
  },
  vitals: {
    bp: String,
    heartRate: Number,
    temperature: Number,
    weight: Number,
    height: Number,
    spo2: Number
  },
  symptoms: [{
    type: String
  }],
  diagnosis: [{
    type: String
  }],
  prescriptions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Prescription'
  }],
  notes: {
    type: String,
    default: ''
  },
  aiGeneratedSummary: {
    type: String,
    default: ''
  },
  consentForRecording: {
    type: Boolean,
    default: false
  },
  visitDate: {
    type: Date,
    default: Date.now
  },
  followUpDate: {
    type: Date
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Visit', visitSchema);
