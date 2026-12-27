/** End-to-end API tests against an in-memory MongoDB. */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';

let mongo;
let server;
let base;
const tokens = {};
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

before(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDatabase(mongo.getUri('test'));
  await mongoose.syncIndexes();
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  server.close();
  await mongoose.disconnect();
  await mongo.stop();
});

async function call(path, { method = 'GET', who, json, form } = {}) {
  const headers = {};
  if (who) headers.Authorization = `Bearer ${tokens[who]}`;
  if (json) headers['Content-Type'] = 'application/json';
  const res = await fetch(base + path, { method, headers, body: json ? JSON.stringify(json) : form });
  const body = res.status === 204 ? null : await res.json();
  return { status: res.status, body };
}

const form = (text, file) => {
  const data = new FormData();
  if (text) data.append('text', text);
  if (file) data.append('image', new Blob([file]), 'a.png');
  return data;
};

test('signup, duplicate and login', async () => {
  for (const name of ['alice', 'bob']) {
    const res = await call('/auth/signup', {
      method: 'POST',
      json: { name, username: name, email: `${name}@x.dev`, password: 'secret123' },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.user.passwordHash, undefined);
    tokens[name] = res.body.token;
  }
  const dup = await call('/auth/signup', {
    method: 'POST',
    json: { name: 'a', username: 'alice', email: 'other@x.dev', password: 'secret123' },
  });
  assert.equal(dup.status, 409);
  const ok = await call('/auth/login', { method: 'POST', json: { email: 'ALICE@x.dev', password: 'secret123' } });
  assert.equal(ok.status, 200);
  const injection = await call('/auth/login', { method: 'POST', json: { email: { $ne: null }, password: 'secret123' } });
  assert.equal(injection.status, 401);
});

test('posts need text or an image, and either is enough', async () => {
  assert.equal((await call('/posts', { method: 'POST', who: 'alice', form: form() })).status, 400);
  assert.equal((await call('/posts', { method: 'POST', who: 'alice', form: form('', Buffer.from('not an image!!')) })).status, 400);
  assert.equal((await call('/posts', { method: 'POST', who: 'alice', form: form('hello') })).status, 201);
  const image = await call('/posts', { method: 'POST', who: 'alice', form: form('', PIXEL) });
  assert.equal(image.status, 201);
  const file = await fetch(base.replace('/api', '') + image.body.post.imagePath);
  assert.equal(file.headers.get('content-type'), 'image/png');
});

test('likes are idempotent and comments keep usernames', async () => {
  const { body } = await call('/posts', { who: 'bob' });
  const { id } = body.posts[1];
  await call(`/posts/${id}/like`, { method: 'PUT', who: 'bob' });
  const twice = await call(`/posts/${id}/like`, { method: 'PUT', who: 'bob' });
  assert.equal(twice.body.post.likesCount, 1);
  assert.deepEqual(twice.body.post.likedBy, ['bob']);

  const comment = await call(`/posts/${id}/comments`, { method: 'POST', who: 'bob', json: { text: 'nice' } });
  assert.equal(comment.body.comment.username, 'bob');
  assert.equal(comment.body.post.commentsCount, 1);

  const rewards = await call('/users/me/rewards', { who: 'bob' });
  assert.equal(rewards.body.earned, 5);

  const unlike = await call(`/posts/${id}/like`, { method: 'DELETE', who: 'bob' });
  assert.equal(unlike.body.post.likesCount, 0);
});

test('cursor pagination visits every post exactly once', async () => {
  for (const sort of ['new', 'liked', 'commented']) {
    const seen = [];
    let cursor = '';
    do {
      const { body } = await call(`/posts?limit=1&sort=${sort}${cursor && `&cursor=${cursor}`}`, { who: 'bob' });
      seen.push(...body.posts.map((p) => p.id));
      cursor = body.nextCursor;
    } while (cursor);
    assert.equal(seen.length, 2);
    assert.equal(new Set(seen).size, 2);
  }
});

test('follow, and only the author can delete', async () => {
  const { body } = await call('/posts', { who: 'bob' });
  const post = body.posts[0];
  await call(`/users/${post.author.id}/follow`, { method: 'PUT', who: 'bob' });
  assert.equal((await call('/posts?following=true', { who: 'bob' })).body.posts.length, 2);
  assert.equal((await call(`/posts/${post.id}`, { method: 'DELETE', who: 'bob' })).status, 404);
  assert.equal((await call(`/posts/${post.id}`, { method: 'DELETE', who: 'alice' })).status, 204);
  assert.equal((await call('/posts')).status, 401);
});
