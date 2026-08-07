// Bring in mongoose
const mongoose = require('mongoose');
const mongooseFuzzySearching = require('mongoose-fuzzy-searching');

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

// Add fuzzy search on food names and symptom names
logSchema.plugin(mongooseFuzzySearching, {
  fields: ['foods.name', 'symptoms.name']
});

// Make the model so we can use it
module.exports = mongoose.model('Log', logSchema);