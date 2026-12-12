const express = require('express');
const router = express.Router();
const Color = require('../models/Color');
const { protect, adminOnly } = require('../middleware/authMiddleware');

/**
 * @typedef {import('express').Request} Request
 * @typedef {import('express').Response} Response
 */

// GET /api/colors - Public/Authenticated paint catalog
router.get('/', async (/** @type {Request} */ req, /** @type {Response} */ res) => {
  try {
    const colors = await Color.find().sort({ category: 1, name: 1 });
    return res.json(colors);
  } catch (error) {
    const err = /** @type {Error} */ (error);
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/colors - Admin adds new paint swatch
router.post('/', protect, adminOnly, async (/** @type {Request} */ req, /** @type {Response} */ res) => {
  try {
    const color = await Color.create(req.body);
    return res.status(201).json(color);
  } catch (error) {
    const err = /** @type {Error} */ (error);
    return res.status(400).json({ message: err.message });
  }
});

module.exports = router;