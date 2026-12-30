import client from '../api/client.js';

const base = '/connections/core/';
export const discover = signal => client.get(base + 'discover', { signal });
export const incoming = signal => client.get(base + 'requests/incoming', { signal });
export const outgoing = signal => client.get(base + 'requests/outgoing', { signal });
export const connections = (id, signal) => client.get(base + id + '/first-degree', { signal });
export const connect = id => client.post(base + 'request/' + id);
export const accept = id => client.post(base + 'accept/' + id);
export const reject = id => client.post(base + 'reject/' + id);
export const cancel = id => client.delete(base + 'request/' + id);
export const remove = id => client.delete(base + 'connection/' + id);
