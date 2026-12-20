const express = require('express');
const mongoose = require('mongoose');
const { Query } = require('../models');
const { HttpError, requireAuth, requireRole } = require('../middleware');
const { findCategory } = require('../data/categories');
const { lawsFor, DISCLAIMER } = require('../data/laws');
const { guidanceFor } = require('../data/guidance');

const router = express.Router();
const MAX_LENGTH = 2000;

router.use(requireAuth, requireRole('client'));

function toResult(q) {
  const category = findCategory(q.category);
  return {
    id: q._id.toString(),
    description: q.description,
    category: { key: category.key, name: category.name },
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

  const query = await Query.create({ user: req.user.id, description, category });
  res.status(201).json({ query: toGuidance(query) });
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
