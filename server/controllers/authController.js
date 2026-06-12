const { createDataService } = require('../services/dataService');
const { hashPassword, comparePassword, generateToken } = require('../services/authService');
const { validateEmail, validateRequired, validatePassword } = require('../utils/validators');
const path = require('path');

const userService = createDataService('users.json');
const activityService = createDataService('activity.json');

/**
 * POST /register
 * Register a new user account
 */
async function register(req, res) {
  try {
    const { name, email, password, rememberMe } = req.body;

    // Validate required fields
    const { valid, missing } = validateRequired({ name, email, password });
    if (!valid) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`
      });
    }

    // Validate email format
    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Validate password
    const pwdCheck = validatePassword(password);
    if (!pwdCheck.valid) {
      return res.status(400).json({
        success: false,
        message: pwdCheck.message
      });
    }

    // Check for duplicate email
    const existingUser = userService.findOne(u => u.email.toLowerCase() === email.toLowerCase());
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists'
      });
    }

    // Hash password and create user
    const hashedPassword = hashPassword(password);
    const newUser = userService.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      avatar: null,
      role: 'admin',
      preferences: { theme: 'dark', notifications: true, autoSave: true }
    });

    // Log activity
    activityService.create({
      userId: newUser.id,
      type: 'register',
      description: 'Account created successfully',
      metadata: { email: newUser.email }
    });

    // Generate token
    const token = generateToken(newUser, rememberMe || false);

    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser;

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during registration'
    });
  }
}

/**
 * POST /login
 * Authenticate user and return token
 */
async function login(req, res) {
  try {
    const { email, password, rememberMe } = req.body;

    // Validate required fields
    const { valid, missing } = validateRequired({ email, password });
    if (!valid) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`
      });
    }

    // Find user by email
    const user = userService.findOne(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Compare password
    const isMatch = comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Log activity
    activityService.create({
      userId: user.id,
      type: 'login',
      description: `Logged in successfully`,
      metadata: { email: user.email }
    });

    // Generate token
    const token = generateToken(user, rememberMe || false);

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
        token
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during login'
    });
  }
}

/**
 * GET /profile
 * Get the authenticated user's profile
 */
async function getProfile(req, res) {
  try {
    const user = userService.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { password, ...userWithoutPassword } = user;

    return res.status(200).json({
      success: true,
      data: userWithoutPassword
    });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * PUT /profile
 * Update the authenticated user's profile
 */
async function updateProfile(req, res) {
  try {
    const { name, email, preferences, currentPassword, newPassword } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name.trim();

    if (email !== undefined) {
      if (!validateEmail(email)) {
        return res.status(400).json({
          success: false,
          message: 'Please provide a valid email address'
        });
      }
      // Check for duplicate email (not self)
      const existing = userService.findOne(
        u => u.email.toLowerCase() === email.toLowerCase() && u.id !== req.user.id
      );
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email already exists'
        });
      }
      updates.email = email.toLowerCase().trim();
    }

    if (preferences !== undefined) updates.preferences = preferences;

    // Handle password change
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          message: 'Current password is required to set a new password'
        });
      }
      const user = userService.findById(req.user.id);
      const isMatch = comparePassword(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }
      const pwdCheck = validatePassword(newPassword);
      if (!pwdCheck.valid) {
        return res.status(400).json({
          success: false,
          message: pwdCheck.message
        });
      }
      updates.password = hashPassword(newPassword);
    }

    const updatedUser = userService.update(req.user.id, updates);
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Log activity
    activityService.create({
      userId: req.user.id,
      type: 'profile_updated',
      description: 'Updated profile information',
      metadata: { fields: Object.keys(updates).filter(k => k !== 'password') }
    });

    const { password, ...userWithoutPassword } = updatedUser;

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: userWithoutPassword
    });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

/**
 * POST /avatar
 * Upload user avatar
 */
async function uploadAvatar(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const avatarPath = `/uploads/avatars/${req.file.filename}`;

    const updatedUser = userService.update(req.user.id, { avatar: avatarPath });
    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const { password, ...userWithoutPassword } = updatedUser;

    return res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: userWithoutPassword
    });
  } catch (err) {
    console.error('Upload avatar error:', err);
    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
}

module.exports = { register, login, getProfile, updateProfile, uploadAvatar };
