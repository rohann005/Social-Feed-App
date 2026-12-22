import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, Post } from './models.js';

const { MONGO_URI, JWT_SECRET, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET');

const app = express();
app.use(cors({ origin: CLIENT_URL || '*' }));
app.use(express.json({ limit: '3mb' }));

const fail = (res, message, code = 400) => res.status(code).json({ message });
const session = (user) => ({
  token: jwt.sign({ id: user._id, username: user.username }, JWT_SECRET, { expiresIn: '7d' }),
  username: user.username,
});
// Rejects requests without a valid token
const auth = (req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    fail(res, 'Please log in again', 401);
  }
};

app.post('/api/signup', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!/^\w{3,20}$/.test(username)) return fail(res, 'Username: 3-20 letters, numbers or _');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(res, 'Enter a valid email');
  if (password.length < 6) return fail(res, 'Password needs at least 6 characters');
  if (await User.exists({ $or: [{ email }, { username }] })) return fail(res, 'Email or username already taken', 409);
  const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

app.post('/api/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password)))
    return fail(res, 'Wrong email or password', 401);
  res.json(session(user));
});

// Cursor pagination: uses the _id index, so no slow skip() and no duplicate posts
app.get('/api/posts', async (req, res) => {
  const { before } = req.query;
  const filter = mongoose.isValidObjectId(before) ? { _id: { $lt: before } } : {};
  const posts = await Post.find(filter).sort({ _id: -1 }).limit(11).lean();
  res.json({ posts: posts.slice(0, 10), hasMore: posts.length > 10 });
});

app.post('/api/posts', auth, async (req, res) => {
  const text = String(req.body.text || '').trim();
  const image = String(req.body.image || '');
  if (!text && !image) return fail(res, 'Write something or add a photo');
  if (text.length > 1000) return fail(res, 'Post is over 1000 characters');
  if (image && !image.startsWith('data:image/')) return fail(res, 'Invalid image');
  const post = await Post.create({ author: req.user.id, username: req.user.username, text, image });
  res.status(201).json(post);
});

// Toggle like atomically
app.post('/api/posts/:id/like', auth, async (req, res) => {
  const { username } = req.user;
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    [{ $set: { likes: { $cond: [{ $in: [username, '$likes'] },
      { $setDifference: ['$likes', [username]] },
      { $concatArrays: ['$likes', [username]] }] } } }],
    { new: true, projection: { likes: 1 } },
  );
  post ? res.json({ likes: post.likes }) : fail(res, 'Post not found', 404);
});

app.post('/api/posts/:id/comments', auth, async (req, res) => {
  const text = String(req.body.text || '').trim();
  if (!text || text.length > 300) return fail(res, 'Comment must be 1-300 characters');
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { username: req.user.username, text } } },
    { new: true, projection: { comments: 1 } },
  );
  post ? res.json({ comments: post.comments }) : fail(res, 'Post not found', 404);
});

app.use((err, req, res, next) => {
  console.error(err);
  fail(res, 'Something went wrong', err.status || 500);
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API running on ${PORT}`));
