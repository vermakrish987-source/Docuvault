const mongoose = require('mongoose');

const MAX_STORAGE_BYTES = parseInt(process.env.STORAGE_LIMIT_BYTES, 10) || 10 * 1024 * 1024 * 1024;

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  username: {
    type: String,
    trim: true,
    lowercase: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false
  },
  usedStorage: {
    type: Number,
    default: 0
  },
  storageLimit: {
    type: Number,
    default: MAX_STORAGE_BYTES
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
