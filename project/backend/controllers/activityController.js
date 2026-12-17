const ActivityLog = require('../models/ActivityLog');

const getMyActivities = async (req, res) => {
  try {
    const userId = req.user._id;
    const limit = parseInt(req.query.limit) || 50;

    const activities = await ActivityLog.find({ actor: userId })
      .populate('document', 'title originalName category extension')
      .sort({ createdAt: -1 })
      .limit(limit);

    return res.status(200).json({
      success: true,
      activities
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getMyActivities };
