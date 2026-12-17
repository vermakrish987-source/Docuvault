const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  originalName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  extension: {
    type: String,
    required: true,
    lowercase: true
  },
  mimeType: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['PDFs', 'Documents', 'Spreadsheets', 'Images', 'Archives', 'Others'],
    default: 'Others'
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sharedWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    permission: {
      type: String,
      enum: ['view', 'download'],
      default: 'view'
    },
    grantedAt: {
      type: Date,
      default: Date.now
    }
  }],
  shareableLink: {
    token: {
      type: String,
      default: null
    },
    isActive: {
      type: Boolean,
      default: false
    },
    permission: {
      type: String,
      enum: ['view', 'download'],
      default: 'view'
    },
    expiresAt: {
      type: Date,
      default: null
    }
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

documentSchema.index({ owner: 1, category: 1 });
documentSchema.index({ 'sharedWith.user': 1 });
documentSchema.index({ 'shareableLink.token': 1 });

module.exports = mongoose.model('Document', documentSchema);
