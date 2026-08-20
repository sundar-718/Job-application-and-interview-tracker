import { body } from 'express-validator';

export const applicationValidationRules = [
  body('company')
    .notEmpty()
    .withMessage('Company name is required')
    .trim(),
  body('jobTitle')
    .notEmpty()
    .withMessage('Job title is required')
    .trim(),
  body('location')
    .notEmpty()
    .withMessage('Location is required')
    .trim(),
  body('jobType')
    .isIn(['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'])
    .withMessage('Job type must be Full-time, Part-time, Contract, Internship, or Remote'),
  body('applicationDate')
    .optional({ checkFalsy: true })
    .isISO8601()
    .withMessage('Application date must be a valid date'),
  body('status')
    .optional()
    .isIn([
      'Saved',
      'Applied',
      'Online Assessment',
      'Technical Interview',
      'HR Interview',
      'Offer',
      'Rejected',
    ])
    .withMessage('Invalid application status'),
  body('salary')
    .optional()
    .trim(),
  body('jobUrl')
    .optional()
    .trim(),
  body('description')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
];
