const express = require('express');
const router = express.Router();
const { getPatient, updatePatient, getPatientHistory, getPatientByQR, getAllPatients } = require('../controllers/patientController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getAllPatients);
router.get('/qr/:qrToken', protect, getPatientByQR);
router.get('/:id/history', protect, getPatientHistory);
router.get('/:id', protect, getPatient);
router.put('/:id', protect, updatePatient);

module.exports = router;
