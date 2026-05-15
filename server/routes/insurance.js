const express = require('express');
const router = express.Router();
const c = require('../controllers/insuranceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.get('/schemes', protect, c.getSchemes);
router.get('/eligible/:patientId', protect, c.getEligibleSchemes);
router.post('/schemes', protect, authorize('admin'), c.createScheme);

module.exports = router;
