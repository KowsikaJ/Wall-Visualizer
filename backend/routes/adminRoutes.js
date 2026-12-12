const express = require('express');
const User = require('../models/User');
const Project = require('../models/Project');
const Color = require('../models/Color');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/admin/kpis - Real-time KPIs for Admin Dashboard
router.get('/kpis', protect, adminOnly, async (req, res) => {
  try {
    const [totalUsers, totalProjects, totalColors, recentProjects] = await Promise.all([
      User.countDocuments({ role: 'User' }),
      Project.countDocuments(),
      Color.countDocuments(),
      Project.find().populate('userId', 'name email').sort({ updatedAt: -1 }).limit(10)
    ]);

    res.json({
      kpis: {
        totalUsers,
        totalRoomsUploaded: totalProjects,
        totalSavedDesigns: totalProjects,
        activePaletteCount: totalColors
      },
      recentActivity: recentProjects
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;