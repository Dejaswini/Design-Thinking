const express = require('express');
const router = express.Router();
const c = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');

router.post('/', protect, c.createAppointment);
router.post('/walk-in', protect, c.createWalkIn);
router.get('/doctor/:doctorId', protect, c.getDoctorAppointments);
router.get('/patient/:patientId', protect, c.getPatientAppointments);
router.get('/:id', protect, c.getAppointment);
router.patch('/:id/status', protect, c.updateStatus);
router.get('/slots/:doctorId/:date', protect, c.getAvailableSlots);

module.exports = router;
