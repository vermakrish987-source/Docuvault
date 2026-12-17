const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  shareWithUser,
  revokeUserShare,
  getSharedWithMe,
  generateShareableLink,
  disableShareableLink,
  getDocumentByLinkToken,
  downloadByLinkToken,
  viewByLinkToken
} = require('../controllers/shareController');

router.post('/:id/user', protect, shareWithUser);
router.delete('/:id/user/:targetUserId', protect, revokeUserShare);
router.get('/shared-with-me', protect, getSharedWithMe);
router.post('/:id/link', protect, generateShareableLink);
router.delete('/:id/link', protect, disableShareableLink);

router.get('/public/:token', getDocumentByLinkToken);
router.get('/public/:token/download', downloadByLinkToken);
router.get('/public/:token/view', viewByLinkToken);

module.exports = router;
