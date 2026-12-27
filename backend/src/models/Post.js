import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

/* Likes and comments are embedded so the app needs only two collections.
   Usernames are stored with each entry, as the brief requires. */
const likeSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const commentSchema = new mongoose.Schema({
  user: { type: ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  name: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

/** Collection 2 of 2: posts. */
const postSchema = new mongoose.Schema(
  {
    author: {
      user: { type: ObjectId, ref: 'User', required: true },
      username: { type: String, required: true },
      name: { type: String, required: true },
    },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    // Image bytes live in the document (hosts such as Render have no persistent disk).
    // They are never included in feed queries; they are streamed by a separate route.
    image: { data: Buffer, contentType: String },
    hasImage: { type: Boolean, default: false },
    likes: [likeSchema],
    comments: [commentSchema],
    // Denormalised counters make "most liked / most commented" sortable by index.
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

postSchema.index({ likesCount: -1, _id: -1 });
postSchema.index({ commentsCount: -1, _id: -1 });
postSchema.index({ 'author.user': 1, _id: -1 });

export const Post = mongoose.model('Post', postSchema);
