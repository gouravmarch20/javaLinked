import client from '../api/client.js';

export const getInbox = signal => client.get('/notifications/inbox', { signal });
