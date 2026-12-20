const express = require('express');
const mongoose = require('mongoose');
const { Query } = require('../models');
const { HttpError, requireAuth, requireRole } = require('../middleware');
const { findCategory } = require('../data/categories');
const { lawsFor, DISCLAIMER } = require('../data/laws');
const { guidanceFor } = require('../data/guidance');
const mlClient = require('../mlClient');

const router = express.Router();
const MAX_LENGTH = 2000;

router.use(requireAuth, requireRole('client'));

function toResult(q) {
  const category = findCategory(q.category);
  const aiCategory = q.aiCategory ? findCategory(q.aiCategory) : null;
  return {
    id: q._id.toString(),
    description: q.description,
    category: { key: category.key, name: category.name },
    categorySource: q.categorySource || 'manual',
    ai: aiCategory ? { key: aiCategory.key, name: aiCategory.name, confidence: q.aiConfidence } : null,
    createdAt: q.createdAt,
  };
}

// A query with the guidance for its category: laws (FYP-7), action plan and checklist (FYP-8).
function toGuidance(q) {
  const { plan, checklist, nextStep } = guidanceFor(q.category);
  return {
    ...toResult(q),
    laws: lawsFor(q.category),
    actionPlan: plan,
    nextStep,
    checklist,
    disclaimer: DISCLAIMER,
  };
}

// FYP-5/FYP-6: save a problem description and its chosen category to the user's history.
router.post('/', async (req, res) => {
  const description = String(req.body?.description ?? '').trim();
  const category = String(req.body?.category ?? '');
  const errors = {};
  if (!description) errors.description = 'Please describe your problem';
  else if (description.length > MAX_LENGTH) errors.description = `Keep the description under ${MAX_LENGTH} characters`;
  if (!findCategory(category)) errors.category = 'Choose the legal category that fits your problem';
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields', errors);

  // FYP-16: record what the AI detects. The user's choice always wins; the source is 'ai' only when
  // the user kept a confident AI suggestion. If the service is unavailable nothing is recorded.
  const ai = await mlClient.classify(description);
  const aiFields = ai.available ? { aiCategory: ai.category, aiConfidence: ai.confidence } : {};
  const categorySource = ai.available && ai.confident && ai.category === category ? 'ai' : 'manual';

  const query = await Query.create({ user: req.user.id, description, category, categorySource, ...aiFields });
  res.status(201).json({ query: toGuidance(query) });
});

// FYP-14: ask the NLP service which category fits a description. If the service cannot answer,
// the response says so and the user picks the category manually (v1.0 behaviour).
router.post('/classify', async (req, res) => {
  const description = String(req.body?.description ?? '').trim();
  if (!description) throw new HttpError(400, 'Please describe your problem first', { description: 'Please describe your problem' });
  if (description.length > MAX_LENGTH) throw new HttpError(400, `Keep the description under ${MAX_LENGTH} characters`);

  const result = await mlClient.classify(description);
  if (!result.available) {
    return res.json({
      available: false,
      suggestion: null,
      alternatives: [],
      message: 'Automatic detection is not available right now. Please choose the category from the list.',
    });
  }
  const named = (key, confidence) => ({ key, name: findCategory(key).name, confidence });
  return res.json({
    available: true,
    suggestion: result.confident ? named(result.category, result.confidence) : null,
    alternatives: result.alternatives.map((a) => named(a.category, a.confidence)),
    message: result.confident ? '' : 'We are not sure which category fits. Please choose one from the list.',
  });
});

// FYP-5: the user's own history, newest first.
router.get('/', async (req, res) => {
  const items = await Query.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json({ queries: items.map(toResult) });
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, 'Query not found');
  const query = await Query.findOne({ _id: req.params.id, user: req.user.id });
  if (!query) throw new HttpError(404, 'Query not found');
  res.json({ query: toGuidance(query) });
});

module.exports = router;
