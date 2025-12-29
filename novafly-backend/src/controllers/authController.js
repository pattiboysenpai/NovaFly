const User = require('../models/User');
const { comparePassword, validatePasswordStrength } = require('../utils/passwordUtils');
const { generateToken } = require('../utils/tokenUtils');
const { asyncHandler } = require('../middleware/errorHandler');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, passport_number } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, email, and password'
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address'
    });
  }

  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    return res.status(400).json({
      success: false,
      message: passwordValidation.message
    });
  }

  const emailExists = await User.emailExists(email);
  if (emailExists) {
    return res.status(409).json({
      success: false,
      message: 'Email already registered'
    });
  }

  if (passport_number) {
    const passportExists = await User.passportExists(passport_number);
    if (passportExists) {
      return res.status(409).json({
        success: false,
        message: 'Passport number already registered'
      });
    }
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    passport_number
  });

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        passport_number: user.passport_number,
        role: user.role
      },
      token
    }
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password'
    });
  }

  const user = await User.findByEmail(email);
  
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  if (user.is_blocked) {
    return res.status(403).json({
      success: false,
      message: 'Your account has been blocked. Please contact support.'
    });
  }

  const isPasswordValid = await comparePassword(password, user.password);
  
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password'
    });
  }

  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        passport_number: user.passport_number,
        role: user.role
      },
      token
    }
  });
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.status(200).json({
    success: true,
    data: { user }
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, passport_number } = req.body;

  if (passport_number && passport_number !== req.user.passport_number) {
    const passportExists = await User.passportExists(passport_number);
    if (passportExists) {
      return res.status(409).json({
        success: false,
        message: 'Passport number already registered'
      });
    }
  }

  const updatedUser = await User.update(req.user.id, {
    name,
    phone,
    passport_number
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: updatedUser }
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: 'Please provide current password and new password'
    });
  }

  const passwordValidation = validatePasswordStrength(newPassword);
  if (!passwordValidation.isValid) {
    return res.status(400).json({
      success: false,
      message: passwordValidation.message
    });
  }

  const user = await User.findByIdWithPassword(req.user.id);

  const isPasswordValid = await comparePassword(currentPassword, user.password);
  
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: 'Current password is incorrect'
    });
  }

  await User.updatePassword(req.user.id, newPassword);

  res.status(200).json({
    success: true,
    message: 'Password changed successfully'
  });
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword
};
