const express = require('express');
const router = express.Router();
const presentationController = require('../controllers/presentationController');

// Convert text to presentation
router.post('/text-to-presentation', presentationController.textToPresentation);

module.exports = router;
