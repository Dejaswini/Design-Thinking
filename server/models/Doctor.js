const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  specialization: {
    type: String,
    required: true,
    default: 'General Medicine'
  },
  licenseNumber: {
    type: String,
    required: true
  },
  assignedPHC: {
    type: String,
    default: 'PHC-Main'
  },
  department: {
    type: String,
    default: 'General'
  },
  availableSlots: [{
    day: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    },
    startTime: String,
    endTime: String
  }],
  maxAppointmentsPerSlot: {
    type: Number,
    default: 10
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Doctor', doctorSchema);
