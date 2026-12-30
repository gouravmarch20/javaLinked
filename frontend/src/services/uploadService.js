import client from '../api/client.js';

export function uploadPicture(file) {
  const form = new FormData();
  form.append('file', file);
  return client.post('/uploads/file', form, { responseType: 'text' });
}
