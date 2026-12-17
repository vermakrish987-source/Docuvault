const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const Document = require('../models/Document');
const { resolveCategory } = require('../utils/categoryResolver');
const { logActivity } = require('../utils/activityLogger');

const uploadDocument = async (req, res) => {
  try {
    const file = req.file;
    const userId = req.user._id;

    if (!file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const user = await User.findById(userId);
    if (!user) {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.usedStorage + file.size > user.storageLimit) {
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      const remainingBytes = Math.max(0, user.storageLimit - user.usedStorage);
      const remainingMB = (remainingBytes / (1024 * 1024)).toFixed(2);
      return res.status(403).json({
        success: false,
        message: `Storage limit exceeded. Remaining storage: ${remainingMB} MB.`
      });
    }

    const { category, extension } = resolveCategory(file.originalname);

    const doc = await Document.create({
      title: req.body.title || path.parse(file.originalname).name,
      originalName: file.originalname,
      filePath: file.path,
      fileSize: file.size,
      extension,
      mimeType: file.mimetype,
      category,
      owner: userId
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { usedStorage: file.size } },
      { new: true }
    );

    await logActivity({
      actorId: userId,
      action: 'FILE_UPLOAD',
      documentId: doc._id,
      details: { fileName: file.originalname, fileSize: file.size, category },
      req
    });

    return res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      document: doc,
      usedStorage: updatedUser.usedStorage,
      usedBytes: updatedUser.usedStorage,
      storageLimit: updatedUser.storageLimit,
      limitBytes: updatedUser.storageLimit
    });
  } catch (error) {
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getDocuments = async (req, res) => {
  try {
    const userId = req.user._id;
    const { category, search } = req.query;

    const query = { owner: userId, isDeleted: false };

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search && search.trim().length > 0) {
      query.title = { $regex: search.trim(), $options: 'i' };
    }

    const documents = await Document.find(query).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      documents
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getDocumentById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const doc = await Document.findOne({ _id: id, isDeleted: false })
      .populate('owner', 'name email')
      .populate('sharedWith.user', 'name email');

    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const isOwner = doc.owner._id.toString() === userId.toString();
    const shareEntry = doc.sharedWith.find(s => s.user._id.toString() === userId.toString());

    if (!isOwner && !shareEntry) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    return res.status(200).json({
      success: true,
      document: doc,
      userPermission: isOwner ? 'owner' : shareEntry.permission
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const downloadDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const doc = await Document.findOne({ _id: id, isDeleted: false });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const isOwner = doc.owner.toString() === userId.toString();
    const shareEntry = doc.sharedWith.find(s => s.user.toString() === userId.toString());

    if (!isOwner && (!shareEntry || shareEntry.permission !== 'download')) {
      return res.status(403).json({ success: false, message: 'Download permission required' });
    }

    if (!fs.existsSync(doc.filePath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on disk' });
    }

    await logActivity({
      actorId: userId,
      action: 'FILE_DOWNLOAD',
      documentId: doc._id,
      details: { fileName: doc.originalName },
      req
    });

    return res.download(doc.filePath, doc.originalName);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const viewDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const doc = await Document.findOne({ _id: id, isDeleted: false });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const isOwner = doc.owner.toString() === userId.toString();
    const shareEntry = doc.sharedWith.find(s => s.user.toString() === userId.toString());

    if (!isOwner && !shareEntry) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (!fs.existsSync(doc.filePath)) {
      return res.status(404).json({ success: false, message: 'Physical file not found on disk' });
    }

    await logActivity({
      actorId: userId,
      action: 'FILE_VIEW',
      documentId: doc._id,
      details: { fileName: doc.originalName },
      req
    });

    res.setHeader('Content-Type', doc.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${doc.originalName}"`);
    const fileStream = fs.createReadStream(doc.filePath);
    return fileStream.pipe(res);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const doc = await Document.findOne({ _id: id, owner: userId, isDeleted: false });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized' });
    }

    if (fs.existsSync(doc.filePath)) {
      fs.unlinkSync(doc.filePath);
    }

    await Document.findByIdAndUpdate(id, { isDeleted: true });

    const currentUser = await User.findById(userId);
    const newUsedStorage = Math.max(0, (currentUser?.usedStorage || 0) - doc.fileSize);
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { usedStorage: newUsedStorage },
      { new: true }
    );

    await logActivity({
      actorId: userId,
      action: 'FILE_DELETE',
      documentId: doc._id,
      details: { fileName: doc.originalName, fileSize: doc.fileSize },
      req
    });

    return res.status(200).json({
      success: true,
      message: 'Document deleted successfully',
      usedStorage: updatedUser.usedStorage,
      usedBytes: updatedUser.usedStorage,
      storageLimit: updatedUser.storageLimit,
      limitBytes: updatedUser.storageLimit
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getStorageStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    const categories = ['PDFs', 'Documents', 'Spreadsheets', 'Images', 'Archives', 'Others'];

    const aggregation = await Document.aggregate([
      { $match: { owner: userId, isDeleted: false } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalBytes: { $sum: '$fileSize' }
        }
      }
    ]);

    const statsMap = {};
    categories.forEach(cat => {
      statsMap[cat] = { count: 0, totalBytes: 0 };
    });

    aggregation.forEach(item => {
      if (statsMap[item._id]) {
        statsMap[item._id] = { count: item.count, totalBytes: item.totalBytes };
      }
    });

    return res.status(200).json({
      success: true,
      usedStorage: user.usedStorage,
      usedBytes: user.usedStorage,
      storageLimit: user.storageLimit,
      limitBytes: user.storageLimit,
      breakdown: statsMap
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  downloadDocument,
  viewDocument,
  deleteDocument,
  getStorageStats
};
