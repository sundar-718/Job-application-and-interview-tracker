import User from '../models/User.js';
import ErrorResponse from '../utils/errorResponse.js';
import generateToken from '../utils/generateToken.js';
import { mockDb, generateId } from '../utils/mockDb.js';
import bcrypt from 'bcryptjs';

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  const { name, email, password } = req.body;

  try {
    if (global.isMockDB) {
      const emailLower = email.toLowerCase().trim();
      const userExists = mockDb.users.find((u) => u.email === emailLower);

      if (userExists) {
        return next(new ErrorResponse('User already exists', 400));
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = {
        id: generateId(),
        _id: generateId(), // keep both for schema consistency
        name,
        email: emailLower,
        password: hashedPassword,
        createdAt: new Date(),
      };

      mockDb.users.push(user);

      return res.status(201).json({
        success: true,
        message: 'User registered successfully (Demo Mode)',
        token: generateToken(user.id),
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    }

    // Normal DB mode
    const userExists = await User.findOne({ email });

    if (userExists) {
      return next(new ErrorResponse('User already exists', 400));
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token: generateToken(user._id),
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (global.isMockDB) {
      const emailLower = email.toLowerCase().trim();
      const user = mockDb.users.find((u) => u.email === emailLower);

      if (!user) {
        return next(new ErrorResponse('Invalid credentials', 401));
      }

      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return next(new ErrorResponse('Invalid credentials', 401));
      }

      return res.status(200).json({
        success: true,
        message: 'Logged in successfully (Demo Mode)',
        token: generateToken(user.id),
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    }

    // Normal DB Mode
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token: generateToken(user._id),
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res, next) => {
  try {
    if (global.isMockDB) {
      const user = mockDb.users.find((u) => u.id === req.user.id);
      return res.status(200).json({
        success: true,
        data: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    }

    // Normal Mode
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};
