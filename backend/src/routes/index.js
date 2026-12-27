import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as auth from '../controllers/authController.js';
import * as posts from '../controllers/postController.js';
import * as users from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

export const router = Router();

/** Slows down password guessing. */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many attempts, try again in a few minutes' },
});

router.get('/health', (_req, res) => res.json({ status: 'ok' }));

router.post('/auth/signup', authLimiter, auth.signup);
router.post('/auth/login', authLimiter, auth.login);
router.get('/auth/me', requireAuth, auth.me);

router.get('/posts/:id/image', posts.getImage);
router.get('/posts', requireAuth, posts.listPosts);
router.post('/posts', requireAuth, uploadImage, posts.createPost);
router.get('/posts/:id', requireAuth, posts.getPost);
router.delete('/posts/:id', requireAuth, posts.deletePost);
router.route('/posts/:id/like').all(requireAuth).put(posts.setLike).delete(posts.setLike);
router.get('/posts/:id/likes', requireAuth, posts.listLikes);
router.route('/posts/:id/comments').all(requireAuth).get(posts.listComments).post(posts.addComment);

router.get('/users/me/rewards', requireAuth, users.rewards);
router.get('/users/leaderboard', requireAuth, users.leaderboard);
router.get('/users/:id', requireAuth, users.profile);
router.route('/users/:id/follow').all(requireAuth).put(users.setFollow).delete(users.setFollow);
