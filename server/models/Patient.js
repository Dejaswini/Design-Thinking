const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  uhid: {
    type: String,
    unique: true,
    required: true
  },
  qrToken: {
    type: String,
    unique: true,
    required: true
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
    default: 'Unknown'
  },
  emergencyContact: {
    name: String,
    phone: String,
    relation: String
  },
  allergies: [{
    name: { type: String, required: true },
    severity: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'mild'
    }
  }],
  chronicConditions: [{
    type: String
  }],
  currentMedications: [{
    name: String,
    dosage: String,
    frequency: String,
    startDate: Date
  }],
  riskFlags: {
    isChild: { type: Boolean, default: false },
    isElderly: { type: Boolean, default: false },
    isCritical: { type: Boolean, default: false }
  },
  insuranceDetails: {
    provider: String,
    policyNumber: String,
    coverageAmount: Number,
    validTill: Date
  },
  eligibleSchemes: [{
    type: String
  }],
  registeredPHC: {
    type: String,
    default: 'PHC-Main'
  },
  visitHistory: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Visit'
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Patient', patientSchema);
