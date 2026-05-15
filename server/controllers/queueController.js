const Queue = require('../models/Queue');
const Appointment = require('../models/Appointment');

exports.getQueue = async (req, res) => {
  try {
    const { doctorId, date } = req.params;
    const d = new Date(date); d.setHours(0,0,0,0);
    let queue = await Queue.findOne({ doctorId, date: d });
    if (!queue) queue = { entries: [], currentlyServing: 0 };
    res.json({ success: true, queue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.checkIn = async (req, res) => {
  try {
    const { doctorId, patientId, appointmentId, patientName } = req.body;
    const today = new Date(); today.setHours(0,0,0,0);
    let queue = await Queue.findOne({ doctorId, date: today });
    if (!queue) {
      queue = await Queue.create({ doctorId, date: today, entries: [], currentlyServing: 0 });
    }
    const position = queue.entries.length + 1;
    queue.entries.push({ patientId, appointmentId, patientName, position, status: 'waiting', checkInTime: new Date(), estimatedTime: position * 15 });
    await queue.save();
    if (appointmentId) await Appointment.findByIdAndUpdate(appointmentId, { status: 'checked-in', queuePosition: position });
    if (req.io) req.io.emit('queue-update', { doctorId, queue });
    res.json({ success: true, position, estimatedWait: position * 15, queue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.nextPatient = async (req, res) => {
  try {
    const { doctorId } = req.body;
    const today = new Date(); today.setHours(0,0,0,0);
    const queue = await Queue.findOne({ doctorId, date: today });
    if (!queue) return res.status(404).json({ success: false, message: 'No queue found' });
    // Mark current as completed
    const current = queue.entries.find(e => e.status === 'in-progress');
    if (current) current.status = 'completed';
    // Find next waiting
    const next = queue.entries.find(e => e.status === 'waiting');
    if (next) {
      next.status = 'in-progress';
      queue.currentlyServing = next.position;
    }
    await queue.save();
    if (req.io) req.io.emit('queue-update', { doctorId, queue });
    res.json({ success: true, currentPatient: next || null, queue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
