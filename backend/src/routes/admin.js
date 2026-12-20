const express = require('express');
const fs = require('fs');
const mongoose = require('mongoose');
const { LawyerProfile } = require('../models');
const { HttpError, requireAuth, requireRole } = require('../middleware');
const { findCategory } = require('../data/categories');

const router = express.Router();
router.use(requireAuth, requireRole('admin'));

function toRow(p) {
  return {
    id: p._id.toString(),
    fullName: p.fullName,
    email: p.user?.email,
    barCouncilNumber: p.barCouncilNumber,
    specialization: findCategory(p.specialization)?.name,
    city: p.city,
    experienceYears: p.experienceYears,
    credentialName: p.credential?.originalName,
    status: p.status,
    rejectionReason: p.rejectionReason,
    submittedAt: p.updatedAt,
  };
}

async function findProfile(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'Profile not found');
  const profile = await LawyerProfile.findById(id).populate('user', 'email');
  if (!profile) throw new HttpError(404, 'Profile not found');
  return profile;
}

// FYP-11: lawyer profiles waiting for verification (or another status).
router.get('/lawyers', async (req, res) => {
  const status = ['Pending', 'Approved', 'Rejected'].includes(req.query.status) ? req.query.status : 'Pending';
  const items = await LawyerProfile.find({ status }).populate('user', 'email').sort({ updatedAt: 1 });
  res.json({ lawyers: items.map(toRow) });
});

// The uploaded credential file, for the administrator to check.
router.get('/lawyers/:id/credential', async (req, res) => {
  const profile = await findProfile(req.params.id);
  if (!profile.credential?.path || !fs.existsSync(profile.credential.path)) throw new HttpError(404, 'File not found');
  res.type(profile.credential.mimeType);
  res.setHeader('Content-Disposition', `inline; filename="${profile.credential.originalName}"`);
  fs.createReadStream(profile.credential.path).pipe(res);
});

router.post('/lawyers/:id/approve', async (req, res) => {
  const profile = await findProfile(req.params.id);
  profile.status = 'Approved';
  profile.rejectionReason = '';
  profile.reviewedAt = new Date();
  await profile.save();
  res.json({ message: `${profile.fullName} is now verified and listed.`, lawyer: toRow(profile) });
});

router.post('/lawyers/:id/reject', async (req, res) => {
  const reason = String(req.body?.reason ?? '').trim();
  if (!reason) throw new HttpError(400, 'Give a reason for the rejection', { reason: 'A reason is required' });
  const profile = await findProfile(req.params.id);
  profile.status = 'Rejected';
  profile.rejectionReason = reason;
  profile.reviewedAt = new Date();
  await profile.save();
  res.json({ message: `${profile.fullName} was rejected.`, lawyer: toRow(profile) });
});

module.exports = router;
