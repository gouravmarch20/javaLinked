import client from '../api/client.js';

export const getProfiles = signal => client.get('/users/profiles', { signal });
export const getProfile = (id, signal) => client.get('/users/profiles/' + id, { signal });
export const updateProfile = fields => client.put('/users/profiles/me', fields);
