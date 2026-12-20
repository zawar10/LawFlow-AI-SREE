const express = require('express');
const mongoose = require('mongoose');
const { Query } = require('../models');
const { HttpError, requireAuth, requireRole } = require('../middleware');

const router = express.Router();
const MAX_LENGTH = 2000;

router.use(requireAuth, requireRole('client'));

function toResult(q) {
  return {
    id: q._id.toString(),
    description: q.description,
    createdAt: q.createdAt,
  };
}

// FYP-5: save a problem description to the user's query history.
router.post('/', async (req, res) => {
  const description = String(req.body?.description ?? '').trim();
  const errors = {};
  if (!description) errors.description = 'Please describe your problem';
  else if (description.length > MAX_LENGTH) errors.description = `Keep the description under ${MAX_LENGTH} characters`;
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields', errors);

  const query = await Query.create({ user: req.user.id, description });
  res.status(201).json({ query: toResult(query) });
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
  res.json({ query: toResult(query) });
});

module.exports = router;
