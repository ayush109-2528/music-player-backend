const { body, validationResult } = require('express-validator')

/**
 * Track validation middleware
 */
const validateTrack = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title required (1-200 chars)'),
  body('artist')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Artist max 100 chars'),
  body('duration')
    .optional()
    .isInt({ min: 1, max: 3600 })
    .withMessage('Duration 1-3600 seconds'),

  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        errors: errors.array() 
      })
    }
    next()
  }
]

/**
 * Genre validation
 */
const validateGenre = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Genre name 2-50 chars'),
  body('color')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Invalid hex color'),

  (req, res, next) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        errors: errors.array() 
      })
    }
    next()
  }
]

/**
 * Email validation
 */
const validateEmail = body('email')
  .isEmail()
  .normalizeEmail()
  .withMessage('Valid email required')

module.exports = {
  validateTrack,
  validateGenre,
  validateEmail
}
