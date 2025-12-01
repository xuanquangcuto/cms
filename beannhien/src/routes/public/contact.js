const express = require('express');
const router = express.Router();
const contactController = require('../../controllers/public/contactController');
const { contactFormLimiter } = require('../../middlewares/rateLimiter');
const { submitContactValidation } = require('../../validators/schemas/contactSchema');

// Submit contact form with rate limiting (max 5 per hour per IP)
router.post('/', contactFormLimiter, submitContactValidation, contactController.submitContactForm);

module.exports = router;
