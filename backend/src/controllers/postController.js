import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';
import { sniffImageType } from '../utils/image.js';
import { postProjection, toCommentDto, toPostDto } from '../utils/postView.js';

const { ObjectId } = mongoose.Types;

/** Field each feed tab is ordered by (ties are broken by _id). */
const SORT_FIELDS = { liked: 'likesCount', commented: 'commentsCount' };

function assertId(id) {
  if (!ObjectId.isValid(id)) throw new HttpError(404, 'Post not found');
  return new ObjectId(id);
}

async function findPostView(id, viewerId) {
  const [doc] = await Post.aggregate([{ $match: { _id: id } }, { $project: postProjection(viewerId) }]);
  if (!doc) throw new HttpError(404, 'Post not found');
  return toPostDto(doc);
}

async function getAuthor(userId) {
  const user = await User.findById(userId);
  if (!user) throw new HttpError(401, 'Account no longer exists');
  return user;
}

/**
 * GET /api/posts - keyset (cursor) pagination.
 * Unlike skip/limit it stays fast on deep pages and does not repeat items
 * when new posts arrive while someone is scrolling.
 */
export async function listPosts(req, res) {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 8, 1), 20);
  const sortField = SORT_FIELDS[req.query.sort];
  const filters = [];

  if (req.query.author) {
    if (!ObjectId.isValid(req.query.author)) throw new HttpError(400, 'Invalid author');
    filters.push({ 'author.user': new ObjectId(req.query.author) });
  }
  if (req.query.following === 'true') {
    const { following } = await getAuthor(req.userId);
    filters.push({ 'author.user': { $in: following } });
  }
  if (typeof req.query.q === 'string' && req.query.q.trim()) {
    const escaped = req.query.q.trim().slice(0, 60).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = new RegExp(escaped, 'i');
    filters.push({ $or: [{ text: match }, { 'author.username': match }, { 'author.name': match }] });
  }

  // Cursor is "<id>" for newest-first, or "<count>_<id>" for ranked tabs.
  if (typeof req.query.cursor === 'string') {
    const parts = req.query.cursor.split('_');
    const id = parts.at(-1);
    if (!ObjectId.isValid(id)) throw new HttpError(400, 'Invalid cursor');
    const olderId = { _id: { $lt: new ObjectId(id) } };
    if (sortField) {
      const count = Number(parts[0]) || 0;
      filters.push({ $or: [{ [sortField]: { $lt: count } }, { [sortField]: count, ...olderId }] });
    } else {
      filters.push(olderId);
    }
  }

  const docs = await Post.aggregate([
    { $match: filters.length ? { $and: filters } : {} },
    { $sort: sortField ? { [sortField]: -1, _id: -1 } : { _id: -1 } },
    { $limit: limit + 1 }, // one extra row tells us whether another page exists
    { $project: postProjection(req.userId) },
  ]);

  const page = docs.slice(0, limit);
  const last = page.at(-1);
  let nextCursor = null;
  if (docs.length > limit) nextCursor = sortField ? `${last[sortField]}_${last._id}` : String(last._id);

  res.json({ posts: page.map(toPostDto), nextCursor });
}

export async function getPost(req, res) {
  res.json({ post: await findPostView(assertId(req.params.id), req.userId) });
}

export async function createPost(req, res) {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const file = req.file;

  // Either text or an image is enough; only an entirely empty post is rejected.
  if (!text && !file) throw new HttpError(400, 'Write something or add an image');

  let image;
  if (file) {
    const contentType = sniffImageType(file.buffer);
    if (!contentType) throw new HttpError(400, 'Only JPG, PNG, GIF or WEBP images are allowed');
    image = { data: file.buffer, contentType };
  }

  const user = await getAuthor(req.userId);
  const post = await Post.create({
    author: { user: user._id, username: user.username, name: user.name },
    text,
    image,
    hasImage: Boolean(image),
  });

  res.status(201).json({ post: await findPostView(post._id, req.userId) });
}

export async function deletePost(req, res) {
  const id = assertId(req.params.id);
  const { deletedCount } = await Post.deleteOne({ _id: id, 'author.user': req.userId });
  if (!deletedCount) throw new HttpError(404, 'Post not found or not yours');
  res.status(204).end();
}

/** Public so that <img> tags can load it; content never changes, so cache hard. */
export async function getImage(req, res) {
  const post = await Post.findById(assertId(req.params.id)).select('image');
  if (!post?.image?.data) throw new HttpError(404, 'Image not found');
  res.set('Content-Type', post.image.contentType);
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(post.image.data);
}

/**
 * PUT/DELETE /api/posts/:id/like - idempotent, and atomic so rapid taps or
 * simultaneous users can never double-count.
 */
export async function setLike(req, res) {
  const id = assertId(req.params.id);
  const user = await getAuthor(req.userId);

  if (req.method === 'PUT') {
    await Post.updateOne(
      { _id: id, 'likes.user': { $ne: user._id } },
      { $push: { likes: { user: user._id, username: user.username } }, $inc: { likesCount: 1 } },
    );
  } else {
    await Post.updateOne(
      { _id: id, 'likes.user': user._id },
      { $pull: { likes: { user: user._id } }, $inc: { likesCount: -1 } },
    );
  }
  res.json({ post: await findPostView(id, req.userId) });
}

export async function listLikes(req, res) {
  const post = await Post.findById(assertId(req.params.id)).select('likes');
  if (!post) throw new HttpError(404, 'Post not found');
  res.json({ users: post.likes.map((like) => ({ id: String(like.user), username: like.username })).reverse() });
}

export async function listComments(req, res) {
  const post = await Post.findById(assertId(req.params.id)).select('comments');
  if (!post) throw new HttpError(404, 'Post not found');
  res.json({ comments: post.comments.map(toCommentDto) });
}

export async function addComment(req, res) {
  const id = assertId(req.params.id);
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) throw new HttpError(400, 'Comment cannot be empty');
  if (text.length > 500) throw new HttpError(400, 'Comment is too long (500 characters max)');

  const user = await getAuthor(req.userId);
  const comment = { _id: new ObjectId(), user: user._id, username: user.username, name: user.name, text, createdAt: new Date() };
  const { matchedCount } = await Post.updateOne({ _id: id }, { $push: { comments: comment }, $inc: { commentsCount: 1 } });
  if (!matchedCount) throw new HttpError(404, 'Post not found');

  res.status(201).json({ comment: toCommentDto(comment), post: await findPostView(id, req.userId) });
}
