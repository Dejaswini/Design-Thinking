const express = require('express');
const router = express.Router();
const c = require('../controllers/visitController');
const { protect } = require('../middleware/auth');

router.post('/', protect, c.createVisit);
router.get('/patient/:patientId', protect, c.getPatientVisits);
router.get('/prefill/:patientId', protect, c.getPrefillData);
router.get('/:id', protect, c.getVisit);
router.put('/:id', protect, c.updateVisit);

module.exports = router;
