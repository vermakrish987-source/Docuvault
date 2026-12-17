const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'vault_secret_key_123', {
    expiresIn: '7d'
  });
};

const register = async (req, res) => {
  try {
    let { name, username, email, password } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    // 1. Check if email is already registered
    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'This email is already registered. Please sign in or use another email address.'
      });
    }

    // 2. Format username and check if same username exists
    let safeUsername = (username || name.split(' ')[0] || cleanEmail.split('@')[0])
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .toLowerCase();

    if (!safeUsername) {
      safeUsername = `user_${Date.now()}`;
    }

    const existingUsername = await User.findOne({ username: safeUsername });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: 'This username already exists. Please choose a different username.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      username: safeUsername,
      email: cleanEmail,
      password: hashedPassword
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        usedStorage: user.usedStorage,
        storageLimit: user.storageLimit,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !email.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter your email or username.' });
    }
    if (!password) {
      return res.status(400).json({ success: false, message: 'Please enter your password.' });
    }

    const identifier = email.trim().toLowerCase();

    // Support signing in by either email or username
    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }]
    }).select('+password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No account found with this email or username. Please check your credentials or create an account.'
      });
    }

    // Check if password matches
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password. The password you entered does not match our records.'
      });
    }

    // Fallback if legacy user didn't have username
    if (!user.username) {
      user.username = (user.name || user.email.split('@')[0])
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .toLowerCase();
      await user.save();
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        usedStorage: user.usedStorage,
        storageLimit: user.storageLimit,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.username) {
      user.username = (user.name || user.email.split('@')[0])
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .toLowerCase();
      await user.save();
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        usedStorage: user.usedStorage,
        storageLimit: user.storageLimit,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length === 0) {
      return res.status(200).json({ success: true, users: [] });
    }

    const users = await User.find({
      _id: { $ne: req.user._id },
      email: { $regex: q.trim(), $options: 'i' }
    }).select('name email _id').limit(10);

    return res.status(200).json({ success: true, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  searchUsers
};
