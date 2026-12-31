import client from '../api/client.js';

export const getProfiles = signal => client.get('/users', { signal });
export const getProfile = (id, signal) => client.get('/users/' + id, { signal });
export const updateProfile = fields => client.put('/users/me', fields);
