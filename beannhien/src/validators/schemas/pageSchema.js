const { validate, rules, body, param, query } = require('../../middlewares/validator');

// Page slug parameter validation
const pageSlugValidation = validate([rules.slug]);

// Update page validation
const updatePageValidation = validate([
  rules.slug,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 255 })
    .withMessage('Title must be between 1 and 255 characters'),
  body('content')
    .optional()
    .custom((value) => {
      // Allow both string (HTML) and object (JSON)
      return typeof value === 'string' || typeof value === 'object';
    })
    .withMessage('Content must be a string or JSON object'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be a valid JSON object'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
  body('change_note')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Change note must be at most 255 characters'),
]);

// Page revisions query validation
const pageRevisionsValidation = validate([
  rules.slug,
  rules.page,
  rules.limit,
]);

// Restore revision validation
const restoreRevisionValidation = validate([
  rules.slug,
  param('revisionId')
    .isInt({ min: 1 })
    .withMessage('Invalid revision ID'),
]);

module.exports = {
  pageSlugValidation,
  updatePageValidation,
  pageRevisionsValidation,
  restoreRevisionValidation,
};
