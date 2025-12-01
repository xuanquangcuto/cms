const { validate, body, param } = require('../../middlewares/validator');

// Group parameter validation
const groupValidation = validate([
  param('group')
    .trim()
    .notEmpty()
    .withMessage('Group is required')
    .isIn(['general', 'contact', 'social', 'footer', 'seo'])
    .withMessage('Invalid setting group'),
]);

// Update settings validation
const updateSettingsValidation = validate([
  body()
    .isObject()
    .withMessage('Request body must be an object'),
  body('site_name')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Site name must be at most 255 characters'),
  body('site_description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Site description must be at most 500 characters'),
  body('contact_email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Contact email must be a valid email'),
  body('contact_phone')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Contact phone must be at most 50 characters'),
  body('contact_address')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Contact address must be at most 500 characters'),
  body('social_facebook')
    .optional()
    .trim()
    .isURL()
    .withMessage('Facebook URL must be a valid URL'),
  body('social_instagram')
    .optional()
    .trim()
    .isURL()
    .withMessage('Instagram URL must be a valid URL'),
  body('social_youtube')
    .optional()
    .trim()
    .isURL()
    .withMessage('YouTube URL must be a valid URL'),
  body('social_linkedin')
    .optional()
    .trim()
    .isURL()
    .withMessage('LinkedIn URL must be a valid URL'),
  body('footer_copyright')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Footer copyright must be at most 500 characters'),
  body('seo_default_title')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('SEO title must be at most 255 characters'),
  body('seo_default_description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('SEO description must be at most 500 characters'),
  body('seo_default_keywords')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('SEO keywords must be at most 500 characters'),
]);

module.exports = {
  groupValidation,
  updateSettingsValidation,
};
