const express = require('express');
const router = express.Router();
const { getAllDoctors, getDoctor, updateDoctor, getDoctorSlots } = require('../controllers/doctorController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getAllDoctors);
router.get('/:id', protect, getDoctor);
router.put('/:id', protect, updateDoctor);
router.get('/:id/slots/:date', protect, getDoctorSlots);

module.exports = router;
