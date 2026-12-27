import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { HttpError } from '../utils/httpError.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

/** Coerces input to a string so objects such as {"$gt": ""} never reach a query. */
const str = (value) => (typeof value === 'string' ? value.trim() : '');

export async function signup(req, res) {
  const name = str(req.body?.name);
  const username = str(req.body?.username).toLowerCase();
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!name) throw new HttpError(400, 'Name is required');
  if (!USERNAME_PATTERN.test(username)) {
    throw new HttpError(400, 'Username must be 3-20 characters: letters, numbers or _');
  }
  if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Enter a valid email address');
  if (password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, username, email, passwordHash });
  res.status(201).json({ token: signToken(user.id), user: user.toClient() });
}

export async function login(req, res) {
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Incorrect email or password');
  }
  res.json({ token: signToken(user.id), user: user.toClient() });
}

export async function me(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new HttpError(401, 'Account no longer exists');
  res.json({ user: user.toClient() });
}
