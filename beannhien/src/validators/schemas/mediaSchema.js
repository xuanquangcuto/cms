const { validate, rules, body, param, query } = require('../../middlewares/validator');

// Media ID parameter validation
const mediaIdValidation = validate([rules.id]);

// Update media metadata validation
const updateMediaValidation = validate([
  rules.id,
  body('alt_text')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Alt text must be at most 255 characters'),
  body('title')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Title must be at most 255 characters'),
]);

// Media list query validation
const mediaListValidation = validate([
  rules.page,
  rules.limit,
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
  query('mimeType')
    .optional()
    .isIn(['image/jpeg', 'image/png', 'image/gif', 'image/webp', ''])
    .withMessage('Invalid MIME type'),
  query('sortBy')
    .optional()
    .isIn(['created_at', 'original_name', 'file_size'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);

module.exports = {
  mediaIdValidation,
  updateMediaValidation,
  mediaListValidation,
};
