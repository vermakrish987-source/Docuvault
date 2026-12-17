const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ actorId, action, documentId = null, details = {}, req = null }) => {
  try {
    const ipAddress = req?.ip || req?.headers?.['x-forwarded-for'] || req?.socket?.remoteAddress || '';
    const userAgent = req?.headers ? req.headers['user-agent'] : '';
    await ActivityLog.create({
      actor: actorId,
      action,
      document: documentId,
      details,
      ipAddress,
      userAgent
    });
  } catch (error) {
    console.error('Activity logging failed:', error.message);
  }
};

module.exports = { logActivity };
