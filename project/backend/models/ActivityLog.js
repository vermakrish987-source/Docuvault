const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  actor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    enum: [
      'FILE_UPLOAD',
      'FILE_VIEW',
      'FILE_DOWNLOAD',
      'FILE_DELETE',
      'FILE_SHARE_USER',
      'FILE_SHARE_REVOKE',
      'LINK_SHARE_ENABLED',
      'LINK_SHARE_DISABLED'
    ],
    required: true
  },
  document: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    default: null
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String,
    default: ''
  },
  userAgent: {
    type: String,
    default: ''
  }
}, { timestamps: { createdAt: true, updatedAt: false } });

activityLogSchema.index({ actor: 1, createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
