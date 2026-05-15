const Appointment = require('../models/Appointment');
const Queue = require('../models/Queue');
const Patient = require('../models/Patient');

// @desc    Book online appointment
// @route   POST /api/appointments
exports.createAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, date, timeSlot, reason, phcId, preferredPharmacy } = req.body;

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      date,
      timeSlot,
      reason,
      type: 'online',
      phcId: phcId || 'PHC-Main',
      preferredPharmacy: preferredPharmacy || 'PHC-Main',
      status: 'scheduled'
    });

    res.status(201).json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Register walk-in appointment
// @route   POST /api/appointments/walk-in
exports.createWalkIn = async (req, res) => {
  try {
    const { patientId, doctorId, reason, phcId, preferredPharmacy } = req.body;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get current queue count for position
    const queueCount = await Appointment.countDocuments({
      doctorId,
      date: { $gte: today },
      type: 'walk-in'
    });

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      date: new Date(),
      type: 'walk-in',
      phcId: phcId || 'PHC-Main',
      preferredPharmacy: preferredPharmacy || 'PHC-Main',
      reason,
      status: 'checked-in',
      queuePosition: queueCount + 1,
      estimatedWaitTime: (queueCount + 1) * 15
    });

    res.status(201).json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get doctor's appointments for a date
// @route   GET /api/appointments/doctor/:doctorId
exports.getDoctorAppointments = async (req, res) => {
  try {
    const { date } = req.query;
    let query = { doctorId: req.params.doctorId };

    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const appointments = await Appointment.find(query)
      .populate({
        path: 'patientId',
        populate: { path: 'userId', select: 'name email phone dateOfBirth gender' }
      })
      .sort({ date: 1, queuePosition: 1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get patient's appointments
// @route   GET /api/appointments/patient/:patientId
exports.getPatientAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patientId: req.params.patientId })
      .populate({
        path: 'doctorId',
        populate: { path: 'userId', select: 'name email phone' }
      })
      .sort({ date: -1 });

    res.json({ success: true, count: appointments.length, appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update appointment status
// @route   PATCH /api/appointments/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Emit socket event for real-time queue update
    if (req.io) {
      req.io.emit('appointment-update', appointment);
    }

    res.json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get available slots for a doctor on a date
// @route   GET /api/appointments/slots/:doctorId/:date
exports.getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    const Doctor = require('../models/Doctor');

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    const dateObj = new Date(date);
    const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    const daySlots = doctor.availableSlots.filter(s => s.day === dayName);

    // Generate 30-min slots
    const allSlots = [];
    daySlots.forEach(slot => {
      const [startH, startM] = slot.startTime.split(':').map(Number);
      const [endH, endM] = slot.endTime.split(':').map(Number);
      let h = startH, m = startM;
      while (h < endH || (h === endH && m < endM)) {
        const nm = m + 30;
        const nh = h + Math.floor(nm / 60);
        const am = nm % 60;
        allSlots.push({
          start: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
          end: `${String(nh).padStart(2, '0')}:${String(am).padStart(2, '0')}`
        });
        h = nh; m = am;
      }
    });

    // Get booked slots
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const booked = await Appointment.find({
      doctorId,
      date: { $gte: start, $lte: end },
      status: { $nin: ['cancelled'] },
      type: 'online'
    });

    const bookedSlots = booked.map(a => a.timeSlot.start);

    const availableSlots = allSlots.map(slot => ({
      ...slot,
      available: !bookedSlots.includes(slot.start)
    }));

    res.json({ success: true, slots: availableSlots });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
exports.getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate({
        path: 'patientId',
        populate: { path: 'userId', select: 'name email phone' }
      });
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
