const mongoose = require('mongoose');

const insuranceSchemeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['government', 'private'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  coverageDetails: {
    type: String,
    default: ''
  },
  eligibilityCriteria: {
    type: String,
    default: ''
  },
  maxCoverage: {
    type: Number,
    default: 0
  },
  validStates: [{
    type: String
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('InsuranceScheme', insuranceSchemeSchema);
