const express = require('express');
const router = express.Router();
const c = require('../controllers/qrController');
const { protect } = require('../middleware/auth');

router.get('/generate/:patientId', protect, c.generateQR);
router.post('/scan', protect, c.scanQR);

module.exports = router;
