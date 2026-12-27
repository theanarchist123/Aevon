import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/httpError.js';

const { ObjectId } = mongoose.Types;

export const REWARDS = { firstPost: 100, engagement: 5, engagementLimit: 15 };

/**
 * GET /api/users/me/rewards?since=<ISO start of the viewer's local day>
 * Today's points are derived from the posts collection, so nothing extra is stored.
 */
export async function rewards(req, res) {
  const dayAgo = Date.now() - 48 * 60 * 60 * 1000;
  const requested = Date.parse(req.query.since);
  const since = new Date(Number.isNaN(requested) ? Date.now() - 24 * 60 * 60 * 1000 : Math.max(requested, dayAgo));
  const me = new ObjectId(req.userId);

  const [postedToday, engaged] = await Promise.all([
    Post.exists({ 'author.user': me, createdAt: { $gte: since } }),
    Post.countDocuments({
      'author.user': { $ne: me },
      likes: { $elemMatch: { user: me, createdAt: { $gte: since } } },
      comments: { $elemMatch: { user: me, createdAt: { $gte: since } } },
    }),
  ]);

  const counted = Math.min(engaged, REWARDS.engagementLimit);
  const earned = (postedToday ? REWARDS.firstPost : 0) + counted * REWARDS.engagement;
  const max = REWARDS.firstPost + REWARDS.engagementLimit * REWARDS.engagement;

  res.json({ postedToday: Boolean(postedToday), engaged: counted, earned, left: max - earned, ...REWARDS });
}

/** Ranks creators by activity: 10 per post, 5 per like and 2 per comment received. */
export async function leaderboard(_req, res) {
  const rows = await Post.aggregate([
    {
      $group: {
        _id: '$author.user',
        username: { $first: '$author.username' },
        name: { $first: '$author.name' },
        posts: { $sum: 1 },
        likes: { $sum: '$likesCount' },
        comments: { $sum: '$commentsCount' },
      },
    },
    {
      $addFields: {
        score: { $add: [{ $multiply: ['$posts', 10] }, { $multiply: ['$likes', 5] }, { $multiply: ['$comments', 2] }] },
      },
    },
    { $sort: { score: -1, _id: 1 } },
    { $limit: 20 },
  ]);
  res.json({ leaders: rows.map(({ _id, ...row }) => ({ id: String(_id), ...row })) });
}

export async function profile(req, res) {
  if (!ObjectId.isValid(req.params.id)) throw new HttpError(404, 'User not found');
  const id = new ObjectId(req.params.id);

  const [user, followers, [stats]] = await Promise.all([
    User.findById(id),
    User.countDocuments({ following: id }),
    Post.aggregate([
      { $match: { 'author.user': id } },
      { $group: { _id: null, posts: { $sum: 1 }, likes: { $sum: '$likesCount' } } },
    ]),
  ]);
  if (!user) throw new HttpError(404, 'User not found');

  res.json({
    user: { id: user.id, name: user.name, username: user.username, createdAt: user.createdAt },
    stats: { posts: stats?.posts || 0, likes: stats?.likes || 0, followers, following: user.following.length },
  });
}

/** PUT follows, DELETE unfollows. */
export async function setFollow(req, res) {
  const { id } = req.params;
  if (!ObjectId.isValid(id) || !(await User.exists({ _id: id }))) throw new HttpError(404, 'User not found');
  if (id === req.userId) throw new HttpError(400, 'You cannot follow yourself');

  const update = req.method === 'PUT' ? { $addToSet: { following: id } } : { $pull: { following: id } };
  const user = await User.findByIdAndUpdate(req.userId, update, { returnDocument: 'after' });
  if (!user) throw new HttpError(401, 'Account no longer exists');
  res.json({ user: user.toClient() });
}
