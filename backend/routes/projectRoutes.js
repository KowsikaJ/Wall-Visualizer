const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

/**
 * @typedef {express.Request & { user?: { id: string, role?: string }, file?: Express.Multer.File }} AuthRequest
 */

// POST /api/projects/upload - Upload room photo (accepts 'roomImage' or 'image')
router.post(
  '/upload',
  protect,
  upload.fields([
    { name: 'roomImage', maxCount: 1 },
    { name: 'image', maxCount: 1 }
  ]),
  /** @param {AuthRequest} req @param {express.Response} res */
  (req, res) => {
    const file = req.files?.roomImage?.[0] || req.files?.image?.[0];
    if (!file) {
      return res.status(400).json({ message: 'No room image file uploaded' });
    }
    return res.status(201).json({
      imageUrl: `/uploads/${file.filename}`
    });
  }
);

// POST /api/projects - Create new saved room design
router.post('/', protect, /** @param {AuthRequest} req @param {express.Response} res */ async (req, res) => {
  try {
    const { projectName, originalImageUrl, previewImageUrl, wall } = req.body;

    if (!originalImageUrl || !wall || !wall.hexApplied) {
      return res.status(400).json({ message: 'Missing required room image or wall paint data' });
    }

    const project = await Project.create({
      userId: req.user.id,
      projectName: projectName || 'Untitled Room Makeover',
      originalImageUrl,
      previewImageUrl: previewImageUrl || '',
      wall: {
        polygonCoordinates: wall.polygonCoordinates || [],
        maskBase64: wall.maskBase64 || '',
        hexApplied: wall.hexApplied,
        finish: wall.finish || 'Matte',
        opacity: wall.opacity ?? 0.9,
        dualToneEnabled: Boolean(wall.dualToneEnabled),
        secondaryHex: wall.secondaryHex || '#EDE6D6',
        dualToneDirection: wall.dualToneDirection || 'horizontal',
        dualToneSplit: wall.dualToneSplit ?? 55
      }
    });

    return res.status(201).json(project);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to save design', error: err.message });
  }
});

// GET /api/projects - List all saved designs for logged-in user
router.get('/', protect, /** @param {AuthRequest} req @param {express.Response} res */ async (req, res) => {
  try {
    const projects = await Project.find({ userId: req.user.id }).sort({ createdAt: -1 });
    return res.json(projects);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to load saved designs', error: err.message });
  }
});

// GET /api/projects/:id - Fetch single saved design (used by Edit Design)
router.get('/:id', protect, /** @param {AuthRequest} req @param {express.Response} res */ async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, userId: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Saved design not found' });
    }
    return res.json(project);
  } catch (err) {
    return res.status(400).json({ message: 'Invalid project ID', error: err.message });
  }
});

// PUT /api/projects/:id - Update an existing saved design
router.put('/:id', protect, /** @param {AuthRequest} req @param {express.Response} res */ async (req, res) => {
  try {
    const { projectName, originalImageUrl, previewImageUrl, wall } = req.body;

    const updated = await Project.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      {
        $set: {
          projectName,
          originalImageUrl,
          previewImageUrl,
          wall: {
            polygonCoordinates: wall?.polygonCoordinates || [],
            maskBase64: wall?.maskBase64 || '',
            hexApplied: wall?.hexApplied || '#638068',
            finish: wall?.finish || 'Matte',
            opacity: wall?.opacity ?? 0.9,
            dualToneEnabled: Boolean(wall?.dualToneEnabled),
            secondaryHex: wall?.secondaryHex || '#EDE6D6',
            dualToneDirection: wall?.dualToneDirection || 'horizontal',
            dualToneSplit: wall?.dualToneSplit ?? 55
          }
        }
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Saved design not found' });
    }
    return res.json(updated);
  } catch (err) {
    return res.status(500).json({ message: 'Failed to update design', error: err.message });
  }
});

// DELETE /api/projects/:id - Delete a saved design
router.delete('/:id', protect, /** @param {AuthRequest} req @param {express.Response} res */ async (req, res) => {
  try {
    const deleted = await Project.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!deleted) {
      return res.status(404).json({ message: 'Saved design not found' });
    }
    return res.json({ message: 'Design deleted successfully' });
  } catch (err) {
    return res.status(500).json({ message: 'Failed to delete design', error: err.message });
  }
});

module.exports = router;