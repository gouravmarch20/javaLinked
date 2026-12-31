import test from 'node:test';
import assert from 'node:assert/strict';
import client, { tokenKey, expiredEvent } from '../src/api/client.js';
import { login, signup } from '../src/services/authService.js';
import { getProfiles, getProfile, updateProfile } from '../src/services/profileService.js';
import * as network from '../src/services/connectionService.js';
import { getInbox } from '../src/services/notificationService.js';
import { getFeed, getUserPosts, createPost, likePost, unlikePost } from '../src/services/postService.js';
import { getComments, addComment } from '../src/services/commentService.js';
import { uploadPicture } from '../src/services/uploadService.js';

const storage = new Map();
globalThis.sessionStorage = {
  getItem: key => storage.get(key),
  removeItem: key => storage.delete(key)
};
globalThis.window = new EventTarget();
const response = (config, data) => ({ config, data, status: 200, headers: {} });

test('login returns plain text and skips the existing token', async () => {
  storage.set(tokenKey, 'old');
  client.defaults.adapter = async config => {
    assert.equal(config.headers.get('Authorization'), undefined);
    assert.equal(config.url, '/auth/login');
    return response(config, 'new-token');
  };
  assert.equal(await login({ email: 'test@example.com', password: 'example' }), 'new-token');
});

test('protected requests use the gateway and current JWT', async () => {
  storage.set(tokenKey, 'current');
  client.defaults.adapter = async config => {
    assert.equal(config.baseURL, '/api/v1');
    assert.equal(config.headers.get('Authorization'), 'Bearer current');
    return response(config, '[{"id":1}]');
  };
  assert.deepEqual(await getFeed(), [{ id: 1 }]);
});

test('post and comment services use the resource-based endpoints', async () => {
  storage.set(tokenKey, 'current');
  const requests = [];
  client.defaults.adapter = async config => {
    requests.push([config.method, client.getUri(config), config.data ? JSON.parse(config.data) : undefined]);
    return response(config, []);
  };
  await getFeed();
  await getUserPosts(8);
  await createPost('Hello');
  await likePost(25);
  await unlikePost(25);
  await getComments(25);
  await addComment(25, 'Nice post');
  assert.deepEqual(requests, [
    ['get', '/api/v1/posts/feed', undefined],
    ['get', '/api/v1/posts?userId=8', undefined],
    ['post', '/api/v1/posts', { content: 'Hello' }],
    ['post', '/api/v1/posts/25/likes', undefined],
    ['delete', '/api/v1/posts/25/likes', undefined],
    ['get', '/api/v1/posts/25/comments', undefined],
    ['post', '/api/v1/posts/25/comments', { content: 'Nice post' }]
  ]);
});

test('auth, user, connection and notification services use the renamed routes', async () => {
  storage.set(tokenKey, 'current');
  const requests = [];
  client.defaults.adapter = async config => {
    requests.push([config.method, client.getUri(config), config.headers.get('Authorization')]);
    return response(config, config.responseType === 'text' ? 'token' : []);
  };
  await signup({ name: 'Alex', email: 'alex@example.com', password: 'example' });
  await login({ email: 'alex@example.com', password: 'example' });
  await getProfiles();
  await getProfile(8);
  await getProfile('me');
  await updateProfile({ headline: 'Developer', about: '', profilePictureUrl: '' });
  await network.discover();
  await network.incoming();
  await network.outgoing();
  await network.connections(1);
  await network.connect(8);
  await network.accept(8);
  await network.reject(8);
  await network.cancel(8);
  await network.remove(8);
  await getInbox();
  const jwt = 'Bearer current';
  assert.deepEqual(requests, [
    ['post', '/api/v1/auth/signup', undefined],
    ['post', '/api/v1/auth/login', undefined],
    ['get', '/api/v1/users', jwt],
    ['get', '/api/v1/users/8', jwt],
    ['get', '/api/v1/users/me', jwt],
    ['put', '/api/v1/users/me', jwt],
    ['get', '/api/v1/connections/discover', jwt],
    ['get', '/api/v1/connections/requests/incoming', jwt],
    ['get', '/api/v1/connections/requests/outgoing', jwt],
    ['get', '/api/v1/connections?userId=1', jwt],
    ['post', '/api/v1/connections/requests/8', jwt],
    ['post', '/api/v1/connections/requests/8/accept', jwt],
    ['post', '/api/v1/connections/requests/8/reject', jwt],
    ['delete', '/api/v1/connections/requests/8', jwt],
    ['delete', '/api/v1/connections/8', jwt],
    ['get', '/api/v1/notifications', jwt]
  ]);
});

test('upload keeps the multipart file and plain text URL', async () => {
  storage.set(tokenKey, 'current');
  client.defaults.adapter = async config => {
    assert.equal(config.url, '/uploads/file');
    assert.equal(config.data.get('file').size, 3);
    return response(config, 'https://example.com/photo.png');
  };
  assert.equal(await uploadPicture(new Blob(['abc'])), 'https://example.com/photo.png');
});

test('401 expires only the session that sent the request', async () => {
  let expired = 0;
  window.addEventListener(expiredEvent, () => expired++);
  storage.set(tokenKey, 'old');
  client.defaults.adapter = async config => {
    storage.set(tokenKey, 'new');
    throw { config, response: { status: 401, data: { message: 'Expired' } } };
  };
  await assert.rejects(getFeed(), { status: 401, message: 'Expired' });
  assert.equal(storage.get(tokenKey), 'new');
  assert.equal(expired, 0);
  await assert.rejects(getFeed(), { status: 401 });
  assert.equal(storage.has(tokenKey), false);
  assert.equal(expired, 1);
});
