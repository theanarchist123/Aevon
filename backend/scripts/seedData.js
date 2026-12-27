import { deflateSync, crc32 } from 'node:zlib';
import bcrypt from 'bcryptjs';
import { Post } from '../src/models/Post.js';
import { User } from '../src/models/User.js';

/** Encodes raw RGB pixels produced by paint(x, y) as a PNG, with no image library. */
function png(width, height, paint) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) raw.set(paint(x / width, y / height), y * (width * 3 + 1) + 1 + x * 3);
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2], 8);
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

/** A small procedural landscape: gradient sky, sun and two mountain ridges. */
function landscape({ top, bottom, sun, far, near }) {
  return png(960, 640, (x, y) => {
    const ridgeFar = 0.62 + 0.09 * Math.sin(x * 9 + 1) + 0.04 * Math.sin(x * 23);
    const ridgeNear = 0.78 + 0.08 * Math.sin(x * 6 + 4) + 0.03 * Math.sin(x * 17);
    if (y > ridgeNear) return near;
    if (y > ridgeFar) return far;
    const d = Math.hypot((x - 0.68) * 1.5, y - 0.42);
    if (d < 0.13) return sun;
    return mix(mix(top, bottom, y / 0.7 > 1 ? 1 : y / 0.7), sun, Math.max(0, 0.45 - d));
  });
}

const PEOPLE = [
  ['Demo User', 'demo'],
  ['Aarav Sharma', 'aarav'],
  ['Priya Nair', 'priya'],
  ['Kabir Mehta', 'kabir'],
];

export async function seed() {
  if (await Post.exists({})) return;

  const passwordHash = await bcrypt.hash('demo1234', 10);
  const users = [];
  for (const [name, username] of PEOPLE) {
    users.push(
      (await User.findOne({ username })) ||
        (await User.create({ name, username, email: `${username}@aevon.app`, passwordHash })),
    );
  }
  const [demo, aarav, priya, kabir] = users;

  const sunset = landscape({ top: [36, 24, 82], bottom: [255, 122, 89], sun: [255, 214, 120], far: [72, 38, 92], near: [28, 18, 48] });
  const dawn = landscape({ top: [14, 44, 82], bottom: [120, 220, 232], sun: [255, 244, 214], far: [38, 92, 112], near: [12, 42, 58] });

  const entries = [
    [kabir, 'Shipped my first full-stack project this week. React on the front, Express and MongoDB behind it. 🚀', null],
    [priya, 'Golden hour never disappoints. 🌄', sunset],
    [aarav, 'What is one habit that made you a better developer? Mine: reading the error message twice. 😅', null],
    [priya, '', dawn],
    [demo, 'Welcome to the Social feed! Post text, a photo, or both, then like and comment. ✨', null],
  ];

  const who = (user) => ({ user: user._id, username: user.username });
  for (const [index, [author, text, image]] of entries.entries()) {
    const likes = users.filter((u, i) => u !== author && (i + index) % 3 !== 0).map(who);
    const commenter = users[(index + 1) % users.length];
    const comments = index % 2 === 0 ? [{ ...who(commenter), name: commenter.name, text: 'Love this! 🔥' }] : [];
    await Post.create({
      author: { ...who(author), name: author.name },
      text,
      image: image ? { data: image, contentType: 'image/png' } : undefined,
      hasImage: Boolean(image),
      likes,
      likesCount: likes.length,
      comments,
      commentsCount: comments.length,
    });
  }
}
