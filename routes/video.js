const express = require('express');
const router = express.Router();
const videoController = require('../controllers/videoController');

// Convert text to video
router.post('/text-to-video', videoController.textToVideo);

module.exports = router;
