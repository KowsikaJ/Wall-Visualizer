const mongoose = require('mongoose');

const colorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  shadeCode: { type: String, required: true, unique: true },
  hexCode: { type: String, required: true },
  rgbCode: { type: String, required: true },
  brand: { type: String, default: 'Behr' },
  finishOptions: {
    type: [String],
    default: ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss']
  },
  categoryTags: [{ type: String }], // e.g., ['Living Room', 'Accent']
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Color', colorSchema);