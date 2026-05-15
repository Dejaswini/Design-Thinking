const mongoose = require('mongoose');

const queueSchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  phcId: {
    type: String,
    default: 'PHC-Main'
  },
  entries: [{
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient'
    },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment'
    },
    patientName: String,
    position: Number,
    status: {
      type: String,
      enum: ['waiting', 'in-progress', 'completed', 'skipped'],
      default: 'waiting'
    },
    checkInTime: {
      type: Date,
      default: Date.now
    },
    estimatedTime: Number
  }],
  currentlyServing: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Queue', queueSchema);
