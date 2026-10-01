const meals = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Other'];
function text(value, limit, label, optional = false) {
  if (value == null && optional) return '';
  if (typeof value !== 'string' || value.trim().length > limit || (!optional && !value.trim())) {
    throw new Error(label + ' is invalid.');
  }
  return value.trim();
}
function validate(input) {
  const date = text(input.date, 10, 'Date');
  const parsed = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error('Choose a valid date.');
  }
  const mealTime = text(input.mealTime, 20, 'Meal time');
  if (!meals.includes(mealTime)) throw new Error('Choose a valid meal time.');
  function items(value, kind) {
    if (value == null) return [];
    if (!Array.isArray(value) || value.length > 20) throw new Error('Use up to 20 ' + kind + ' entries.');
    return value.filter(item => item && typeof item === 'object' && typeof item.name === 'string' && item.name.trim()).map(item => {
      const name = text(item.name, 100, kind + ' name');
      if (kind === 'food') return {
        name, quantity: text(item.quantity, 100, 'Quantity', true),
        preparation: text(item.preparation, 200, 'Preparation', true)
      };
      const severity = typeof item.severity === 'string' && /^\d+$/.test(item.severity) ? Number(item.severity) : item.severity;
      if (!Number.isInteger(severity) || severity < 1 || severity > 10) throw new Error('Severity must be a whole number from 1 to 10.');
      return { name, severity, onsetTime: text(item.onsetTime, 50, 'Onset time', true) };
    });
  }
  const foods = items(input.foods, 'food');
  const symptoms = items(input.symptoms, 'symptom');
  if (!foods.length && !symptoms.length) throw new Error('Add at least one food or symptom.');
  return { date, mealTime, foods, symptoms, notes: text(input.notes, 2000, 'Notes', true) };
}
module.exports = { validate };
