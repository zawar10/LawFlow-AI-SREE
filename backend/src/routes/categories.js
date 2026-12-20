const express = require('express');
const { CATEGORIES } = require('../data/categories');

const router = express.Router();

// FYP-6: the list of legal domains shown in the category dropdown.
router.get('/', (req, res) => {
  res.json({ categories: CATEGORIES });
});

module.exports = router;
