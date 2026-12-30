import test from 'node:test';
import assert from 'node:assert/strict';
import client, { tokenKey, expiredEvent } from '../src/api/client.js';
import { login } from '../src/services/authService.js';
import { getFeed } from '../src/services/postService.js';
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
    assert.equal(config.url, '/users/auth/login');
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
