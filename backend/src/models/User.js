import mongoose from 'mongoose';

/** Collection 1 of 2: users. */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
);

/** Shape that is safe to send to the client. */
userSchema.methods.toClient = function toClient() {
  return {
    id: this.id,
    name: this.name,
    username: this.username,
    email: this.email,
    following: (this.following || []).map(String),
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
