const express = require('express');
const router = express.Router();
const faqController = require('../../controllers/public/faqController');

// Get FAQ list grouped by category
router.get('/', faqController.getFaqList);

module.exports = router;
