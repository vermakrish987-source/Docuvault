const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const Document = require('../models/Document');
const User = require('../models/User');
const { logActivity } = require('../utils/activityLogger');

const shareWithUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, permission = 'view' } = req.body;
    const userId = req.user._id;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Recipient email is required' });
    }

    const doc = await Document.findOne({ _id: id, owner: userId, isDeleted: false });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized' });
    }

    const targetUser = await User.findOne({ email: email.toLowerCase() });
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'No registered user found with that email' });
    }

    if (targetUser._id.toString() === userId.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot share document with yourself' });
    }

    const existingIndex = doc.sharedWith.findIndex(
      s => s.user.toString() === targetUser._id.toString()
    );

    if (existingIndex > -1) {
      doc.sharedWith[existingIndex].permission = permission;
      doc.sharedWith[existingIndex].grantedAt = new Date();
    } else {
      doc.sharedWith.push({
        user: targetUser._id,
        permission,
        grantedAt: new Date()
      });
    }

    await doc.save();

    await logActivity({
      actorId: userId,
      action: 'FILE_SHARE_USER',
      documentId: doc._id,
      details: { sharedToEmail: targetUser.email, permission },
      req
    });

    const updatedDoc = await Document.findById(id).populate('sharedWith.user', 'name email');

    return res.status(200).json({
      success: true,
      message: `Document shared with ${targetUser.email} (${permission} access)`,
      sharedWith: updatedDoc.sharedWith
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const revokeUserShare = async (req, res) => {
  try {
    const { id, targetUserId } = req.params;
    const userId = req.user._id;

    const doc = await Document.findOne({ _id: id, owner: userId, isDeleted: false });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized' });
    }

    doc.sharedWith = doc.sharedWith.filter(
      s => s.user.toString() !== targetUserId.toString()
    );

    await doc.save();

    await logActivity({
      actorId: userId,
      action: 'FILE_SHARE_REVOKE',
      documentId: doc._id,
      details: { revokedUserId: targetUserId },
      req
    });

    const updatedDoc = await Document.findById(id).populate('sharedWith.user', 'name email');

    return res.status(200).json({
      success: true,
      message: 'Access revoked successfully',
      sharedWith: updatedDoc.sharedWith
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getSharedWithMe = async (req, res) => {
  try {
    const userId = req.user._id;

    const documents = await Document.find({
      'sharedWith.user': userId,
      isDeleted: false
    })
      .populate('owner', 'name email')
      .sort({ updatedAt: -1 });

    const formatted = documents.map(doc => {
      const share = doc.sharedWith.find(s => s.user.toString() === userId.toString());
      return {
        _id: doc._id,
        title: doc.title,
        originalName: doc.originalName,
        fileSize: doc.fileSize,
        extension: doc.extension,
        mimeType: doc.mimeType,
        category: doc.category,
        owner: doc.owner,
        permission: share ? share.permission : 'view',
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt
      };
    });

    return res.status(200).json({
      success: true,
      documents: formatted
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const generateShareableLink = async (req, res) => {
  try {
    const { id } = req.params;
    const { permission = 'view', expiresInDays = 7 } = req.body;
    const userId = req.user._id;

    const doc = await Document.findOne({ _id: id, owner: userId, isDeleted: false });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized' });
    }

    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + Number(expiresInDays));

    doc.shareableLink = {
      token,
      isActive: true,
      permission,
      expiresAt
    };

    await doc.save();

    await logActivity({
      actorId: userId,
      action: 'LINK_SHARE_ENABLED',
      documentId: doc._id,
      details: { permission, expiresAt },
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Shareable link created',
      shareableLink: doc.shareableLink
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const disableShareableLink = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const doc = await Document.findOne({ _id: id, owner: userId, isDeleted: false });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized' });
    }

    doc.shareableLink.isActive = false;
    await doc.save();

    await logActivity({
      actorId: userId,
      action: 'LINK_SHARE_DISABLED',
      documentId: doc._id,
      details: {},
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Shareable link disabled'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getDocumentByLinkToken = async (req, res) => {
  try {
    const { token } = req.params;

    const doc = await Document.findOne({
      'shareableLink.token': token,
      'shareableLink.isActive': true,
      isDeleted: false
    }).populate('owner', 'name');

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Link is invalid or has been disabled' });
    }

    if (doc.shareableLink.expiresAt && new Date() > new Date(doc.shareableLink.expiresAt)) {
      return res.status(410).json({ success: false, message: 'This shareable link has expired' });
    }

    return res.status(200).json({
      success: true,
      document: {
        _id: doc._id,
        title: doc.title,
        originalName: doc.originalName,
        fileSize: doc.fileSize,
        extension: doc.extension,
        mimeType: doc.mimeType,
        category: doc.category,
        owner: doc.owner,
        permission: doc.shareableLink.permission,
        expiresAt: doc.shareableLink.expiresAt
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const downloadByLinkToken = async (req, res) => {
  try {
    const { token } = req.params;

    const doc = await Document.findOne({
      'shareableLink.token': token,
      'shareableLink.isActive': true,
      isDeleted: false
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Invalid or inactive link' });
    }

    if (doc.shareableLink.expiresAt && new Date() > new Date(doc.shareableLink.expiresAt)) {
      return res.status(410).json({ success: false, message: 'This link has expired' });
    }

    if (doc.shareableLink.permission !== 'download') {
      return res.status(403).json({ success: false, message: 'This link is configured for view-only access' });
    }

    if (!fs.existsSync(doc.filePath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on disk' });
    }

    return res.download(doc.filePath, doc.originalName);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const viewByLinkToken = async (req, res) => {
  try {
    const { token } = req.params;

    const doc = await Document.findOne({
      'shareableLink.token': token,
      'shareableLink.isActive': true,
      isDeleted: false
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Invalid or inactive link' });
    }

    if (doc.shareableLink.expiresAt && new Date() > new Date(doc.shareableLink.expiresAt)) {
      return res.status(410).json({ success: false, message: 'This link has expired' });
    }

    if (!fs.existsSync(doc.filePath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on disk' });
    }

    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${doc.originalName}"`);
    const fileStream = fs.createReadStream(doc.filePath);
    return fileStream.pipe(res);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  shareWithUser,
  revokeUserShare,
  getSharedWithMe,
  generateShareableLink,
  disableShareableLink,
  getDocumentByLinkToken,
  downloadByLinkToken,
  viewByLinkToken
};
