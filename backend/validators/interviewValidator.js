import { body } from 'express-validator';

export const interviewValidationRules = [
  body('jobApplicationId')
    .isMongoId()
    .withMessage('Invalid job application ID'),
  body('round')
    .notEmpty()
    .withMessage('Interview round name is required')
    .trim(),
  body('date')
    .isISO8601()
    .withMessage('Interview date must be a valid date'),
  body('time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Time must be in HH:MM format (24-hour clock)'),
  body('type')
    .isIn(['Virtual/Video', 'On-site', 'Phone Call', 'Take-home Assessment'])
    .withMessage('Type must be Virtual/Video, On-site, Phone Call, or Take-home Assessment'),
  body('interviewer')
    .optional()
    .trim(),
  body('meetingUrl')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
  body('result')
    .optional()
    .isIn(['Passed', 'Failed', 'Pending', 'No Show'])
    .withMessage('Invalid interview result option'),
];
