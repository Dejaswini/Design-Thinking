const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Get all doctors
// @route   GET /api/doctors
exports.getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('userId', 'name email phone gender assignedPHC');

    res.json({ success: true, count: doctors.length, doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
exports.getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('userId', 'name email phone gender assignedPHC');

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update doctor profile
// @route   PUT /api/doctors/:id
exports.updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('userId', 'name email phone gender');

    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    res.json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor's available slots for a date
// @route   GET /api/doctors/:id/slots/:date
exports.getDoctorSlots = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const date = new Date(req.params.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });

    const daySlots = doctor.availableSlots.filter(s => s.day === dayName);

    // Generate time slots (30 min intervals)
    const slots = [];
    daySlots.forEach(slot => {
      const [startH, startM] = slot.startTime.split(':').map(Number);
      const [endH, endM] = slot.endTime.split(':').map(Number);

      let currentH = startH;
      let currentM = startM;

      while (currentH < endH || (currentH === endH && currentM < endM)) {
        const nextM = currentM + 30;
        const nextH = currentH + Math.floor(nextM / 60);
        const adjustedM = nextM % 60;

        slots.push({
          start: `${String(currentH).padStart(2, '0')}:${String(currentM).padStart(2, '0')}`,
          end: `${String(nextH).padStart(2, '0')}:${String(adjustedM).padStart(2, '0')}`
        });

        currentH = nextH;
        currentM = adjustedM;
      }
    });

    res.json({ success: true, date: req.params.date, dayName, slots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
