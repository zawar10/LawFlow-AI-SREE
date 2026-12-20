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
  },
  { timestamps: true }
);

const Query = mongoose.models.Query || mongoose.model('Query', querySchema);

module.exports = { User, Query };
