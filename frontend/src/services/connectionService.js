import client from '../api/client.js';

const base = '/connections';
export const discover = signal => client.get(base + '/discover', { signal });
export const incoming = signal => client.get(base + '/requests/incoming', { signal });
export const outgoing = signal => client.get(base + '/requests/outgoing', { signal });
export const connections = (id, signal) => client.get(base, { params: { userId: id }, signal });
export const connect = id => client.post(base + '/requests/' + id);
export const accept = id => client.post(base + '/requests/' + id + '/accept');
export const reject = id => client.post(base + '/requests/' + id + '/reject');
export const cancel = id => client.delete(base + '/requests/' + id);
export const remove = id => client.delete(base + '/' + id);
