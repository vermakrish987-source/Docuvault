const express = require('express');
const router = express.Router();
const upload = require('../middlewares/uploadMiddleware');
const { protect } = require('../middlewares/authMiddleware');
const {
  uploadDocument,
  getDocuments,
  getDocumentById,
  downloadDocument,
  viewDocument,
  deleteDocument,
  getStorageStats
} = require('../controllers/documentController');

router.post('/upload', protect, upload.single('file'), uploadDocument);
router.get('/', protect, getDocuments);
router.get('/stats', protect, getStorageStats);
router.get('/:id', protect, getDocumentById);
router.get('/:id/download', protect, downloadDocument);
router.get('/:id/view', protect, viewDocument);
router.delete('/:id', protect, deleteDocument);

module.exports = router;
