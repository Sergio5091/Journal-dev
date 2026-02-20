const mongoose = require('mongoose');

const daySchema = new mongoose.Schema({
  day: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['éducatif', 'découverte', 'humoristique', 'storytelling'],
    required: true
  },
  angle: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  }
});

const weeklyPlanSchema = new mongoose.Schema({
  generatedAt: {
    type: Date,
    default: Date.now
  },
  days: [daySchema]  // Array de 7 jours
}, {
  timestamps: true
});

module.exports = mongoose.model('WeeklyPlan', weeklyPlanSchema);