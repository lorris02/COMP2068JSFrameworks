// Bring in mongoose
const mongoose = require('mongoose');

// Set up what a log entry looks like
const logSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  mealTime: {
    type: String,
    enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Other'],
    required: true
  },
  foods: [{
    name: {
      type: String,
      required: true
    },
    quantity: String,
    preparation: String
  }],
  symptoms: [{
    name: {
      type: String,
      required: true
    },
    severity: {
      type: Number,
      min: 1,
      max: 10,
      required: true
    },
    onsetTime: String
  }],
  notes: String
}, {
  timestamps: true
});

// Make the model so we can use it
module.exports = mongoose.model('Log', logSchema);