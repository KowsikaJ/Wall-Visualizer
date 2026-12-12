const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    projectName: { type: String, required: true, trim: true },
    originalImageUrl: { type: String, required: true },
    previewImageUrl: { type: String },
   wall: {
      polygonCoordinates: { type: [[[Number]]], default: [] },
      maskBase64: { type: String, default: '' },
      hexApplied: { type: String, required: true },
      finish: { type: String, enum: ['Matte', 'Eggshell', 'Satin', 'Semi-Gloss'], default: 'Matte' },
      opacity: { type: Number, default: 0.9 },
      dualToneEnabled: { type: Boolean, default: false },
      secondaryHex: { type: String, default: '#EDE6D6' },
      dualToneDirection: { type: String, enum: ['horizontal', 'vertical'], default: 'horizontal' },
      dualToneSplit: { type: Number, default: 55 }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);