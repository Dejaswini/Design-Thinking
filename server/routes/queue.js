const express = require('express');
const router = express.Router();
const c = require('../controllers/queueController');
const { protect } = require('../middleware/auth');

router.get('/:doctorId/:date', protect, c.getQueue);
router.post('/check-in', protect, c.checkIn);
router.patch('/next', protect, c.nextPatient);

module.exports = router;
