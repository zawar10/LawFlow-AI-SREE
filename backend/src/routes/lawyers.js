const express = require('express');
const fs = require('fs');
const { LawyerProfile } = require('../models');
const { HttpError, requireAuth, requireRole } = require('../middleware');
const { credentialUpload } = require('../upload');
const { findCategory } = require('../data/categories');

const router = express.Router();

function toProfile(p) {
  return {
    id: p._id.toString(),
    fullName: p.fullName,
    barCouncilNumber: p.barCouncilNumber,
    specialization: { key: p.specialization, name: findCategory(p.specialization)?.name },
    city: p.city,
    experienceYears: p.experienceYears,
    phone: p.phone,
    credentialName: p.credential?.originalName,
    status: p.status,
    rejectionReason: p.rejectionReason,
    updatedAt: p.updatedAt,
  };
}

function validateProfile(body) {
  const errors = {};
  const need = [
    ['fullName', 'Full name'],
    ['barCouncilNumber', 'Bar Council licence number'],
    ['city', 'City'],
    ['phone', 'Phone number'],
  ];
  need.forEach(([key, label]) => {
    if (!String(body[key] ?? '').trim()) errors[key] = `${label} is required`;
  });
  if (!findCategory(body.specialization)) errors.specialization = 'Choose your specialization';
  const years = Number(body.experienceYears);
  if (body.experienceYears === undefined || body.experienceYears === '' || !Number.isInteger(years) || years < 0 || years > 60) {
    errors.experienceYears = 'Enter your years of experience (0-60)';
  }
  return errors;
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// FYP-12: search Approved lawyers by specialization and city.
router.get('/', requireAuth, requireRole('client', 'admin'), async (req, res) => {
  const filter = { status: 'Approved' };
  const { specialization, city } = req.query;
  if (specialization) {
    if (!findCategory(specialization)) throw new HttpError(400, 'Unknown specialization');
    filter.specialization = specialization;
  }
  if (city && String(city).trim()) filter.city = new RegExp(`^${escapeRegex(String(city).trim())}$`, 'i');

  const lawyers = await LawyerProfile.find(filter).sort({ experienceYears: -1, fullName: 1 });
  res.json({
    lawyers: lawyers.map((p) => {
      const { id, fullName, specialization: spec, city: c, experienceYears, phone } = toProfile(p);
      return { id, fullName, specialization: spec, city: c, experienceYears, phone };
    }),
  });
});

// FYP-10: a lawyer sees their own profile and its verification status.
router.get('/me', requireAuth, requireRole('lawyer'), async (req, res) => {
  const profile = await LawyerProfile.findOne({ user: req.user.id });
  res.json({ profile: profile ? toProfile(profile) : null });
});

// FYP-10: submit or update the profile with a credential file. Status goes to Pending.
router.put('/me', requireAuth, requireRole('lawyer'), credentialUpload, async (req, res) => {
  const body = req.body || {};
  const errors = validateProfile(body);
  const existing = await LawyerProfile.findOne({ user: req.user.id });
  if (!req.file && !existing) errors.credential = 'Upload your Bar Council licence or ID card (PDF or JPG)';
  if (Object.keys(errors).length) {
    if (req.file) fs.rmSync(req.file.path, { force: true });
    throw new HttpError(400, 'Please fix the highlighted fields', errors);
  }

  const update = {
    fullName: body.fullName.trim(),
    barCouncilNumber: body.barCouncilNumber.trim(),
    specialization: body.specialization,
    city: body.city.trim(),
    experienceYears: Number(body.experienceYears),
    phone: body.phone.trim(),
    status: 'Pending',
    rejectionReason: '',
  };
  if (req.file) {
    update.credential = { path: req.file.path, originalName: req.file.originalname, mimeType: req.file.mimetype, size: req.file.size };
  }

  const profile = await LawyerProfile.findOneAndUpdate({ user: req.user.id }, update, {
    new: true,
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true,
  });
  res.json({ message: 'Profile submitted. An administrator will verify it before it is listed.', profile: toProfile(profile) });
});

module.exports = router;
