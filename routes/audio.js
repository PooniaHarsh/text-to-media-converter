const express = require('express');
const router = express.Router();
const audioController = require('../controllers/audioController');

// Convert text to audio
router.post('/text-to-audio', audioController.textToAudio);

module.exports = router;
