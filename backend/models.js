// Only two collections: users and posts. Likes and comments are embedded in posts.
import mongoose from 'mongoose';
const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true }, // bcrypt hash
}, { timestamps: true }));

export const Post = model('Post', new Schema({
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  text: { type: String, trim: true, maxlength: 1000, default: '' },
  image: { type: String, default: '' }, // compressed data URL
  likes: [String], // usernames
  comments: [{ username: String, text: { type: String, maxlength: 300 }, createdAt: { type: Date, default: Date.now } }],
}, { timestamps: true }));
