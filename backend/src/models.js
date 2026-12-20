const mongoose = require('mongoose');
const { CATEGORY_KEYS } = require('./data/categories');

const { Schema } = mongoose;

// A person who uses LawFlow: a client, a lawyer or an administrator.
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['client', 'lawyer', 'admin'], default: 'client' },
  },
  { timestamps: true }
);

userSchema.methods.toPublic = function toPublic() {
  return { id: this._id.toString(), name: this.name, email: this.email, role: this.role };
};

const User = mongoose.models.User || mongoose.model('User', userSchema);

// A legal problem a client describes. Only its owner can see it.
const querySchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: { type: String, required: true, enum: CATEGORY_KEYS },
    // FYP-16: what the AI detected when the query was saved, and who chose the final category.
    aiCategory: { type: String, enum: [...CATEGORY_KEYS, null], default: null },
    aiConfidence: { type: Number, min: 0, max: 1, default: null },
    categorySource: { type: String, enum: ['ai', 'manual'], default: 'manual' },
  },
  { timestamps: true }
);

const Query = mongoose.models.Query || mongoose.model('Query', querySchema);

// A lawyer's professional profile. Only Approved profiles are listed publicly.
const lawyerProfileSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    fullName: { type: String, required: true, trim: true },
    barCouncilNumber: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, enum: CATEGORY_KEYS },
    city: { type: String, required: true, trim: true },
    experienceYears: { type: Number, required: true, min: 0, max: 60 },
    phone: { type: String, required: true, trim: true },
    credential: {
      path: { type: String, required: true },
      originalName: String,
      mimeType: String,
      size: Number,
    },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending', index: true },
    rejectionReason: { type: String, default: '' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

const LawyerProfile = mongoose.models.LawyerProfile || mongoose.model('LawyerProfile', lawyerProfileSchema);

// FYP-13: ids of tokens ended at logout. MongoDB deletes each entry once the token would have expired.
const revokedTokenSchema = new Schema({
  jti: { type: String, required: true, unique: true },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  expiresAt: { type: Date, required: true },
});
revokedTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const RevokedToken = mongoose.models.RevokedToken || mongoose.model('RevokedToken', revokedTokenSchema);

module.exports = { User, Query, LawyerProfile, RevokedToken };
