const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');

const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  student_id: user.student_id || null,
});

const sendAuthResponse = (res, status, user, message) => {
  const token = generateToken(user._id);
  res.cookie('token', token, cookieOptions());

  res.status(status).json({
    success: true,
    message,
    user: publicUser(user),
  });
};

const signup = async (req, res) => {
  try {
    const { name, email, password, role, roll_no } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters',
      });
    }

    const normalizedRole = role === 'admin' ? 'admin' : 'student';

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    let studentId = null;

    if (normalizedRole === 'student') {
      if (!roll_no) {
        return res.status(400).json({
          success: false,
          message: 'Roll number is required to sign up as a student',
        });
      }

      let student = await Student.findOne({ roll_no });

      if (student) {
        const linkedUser = await User.findOne({ student_id: student._id });
        if (linkedUser) {
          return res.status(409).json({
            success: false,
            message: 'An account already exists for this roll number',
          });
        }
      } else {
        student = await Student.create({ roll_no, name, email: email.toLowerCase() });
      }

      studentId = student._id;
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: normalizedRole,
      student_id: studentId,
    });

    sendAuthResponse(res, 201, user, 'Account created successfully');
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or roll number already exists',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong while creating the account',
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    sendAuthResponse(res, 200, user, 'Logged in successfully');
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Something went wrong while logging in',
    });
  }
};

const logout = (req, res) => {
  res.cookie('token', 'loggedout', {
    ...cookieOptions(),
    maxAge: 1000,
  });

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};

const getMe = async (req, res) => {
  res.json({
    success: true,
    user: publicUser(req.user),
  });
};

module.exports = { signup, login, logout, getMe };
