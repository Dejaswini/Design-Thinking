const express = require('express');
const router = express.Router();
const c = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/process-transcript', protect, c.processTranscript);

module.exports = router;
