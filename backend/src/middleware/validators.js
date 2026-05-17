const { body, param, query, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array().map(e => ({ field: e.path, message: e.msg }))
    });
  }
  next();
};

const authValidators = {
  register: [
    body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and number'),
    validate
  ],
  login: [
    body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
  ],
  updatePassword: [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain uppercase, lowercase, and number'),
    validate
  ]
};

const quizValidators = {
  submit: [
    body('answers').isArray({ min: 1 }).withMessage('Answers must be a non-empty array'),
    body('answers.*.questionIndex').isInt({ min: 0 }).withMessage('Question index must be non-negative integer'),
    body('answers.*.selectedOption').isInt({ min: 0, max: 3 }).withMessage('Selected option must be 0-3'),
    body('timeTaken').optional().isInt({ min: 0 }).withMessage('Time taken must be positive'),
    validate
  ]
};

const documentValidators = {
  mongoId: [
    param('id').isMongoId().withMessage('Invalid document ID'),
    validate
  ]
};

const aiValidators = {
  chat: [
    body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Message must be 1-2000 characters'),
    validate
  ],
  conceptExplainer: [
    body('concept').trim().isLength({ min: 1, max: 200 }).withMessage('Concept must be 1-200 characters'),
    validate
  ],
  generateFlashcards: [
    body('count').optional().isInt({ min: 5, max: 30 }).withMessage('Count must be 5-30'),
    validate
  ],
  generateQuiz: [
    body('count').optional().isInt({ min: 3, max: 20 }).withMessage('Count must be 3-20'),
    validate
  ]
};

module.exports = { authValidators, quizValidators, documentValidators, aiValidators, validate };
