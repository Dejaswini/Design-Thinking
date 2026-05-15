const express = require('express');
const router = express.Router();
const c = require('../controllers/prescriptionController');
const { protect } = require('../middleware/auth');

router.post('/', protect, c.createPrescription);
router.get('/patient/:patientId', protect, c.getPatientPrescriptions);
router.get('/pending', protect, c.getPendingPrescriptions);
router.patch('/:id/dispense', protect, c.dispensePrescription);

module.exports = router;
