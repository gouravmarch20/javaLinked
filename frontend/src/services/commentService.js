import client from '../api/client.js';

const path = id => '/posts/core/' + id + '/comments';
export const getComments = (id, signal) => client.get(path(id), { signal });
export const addComment = (id, content) => client.post(path(id), { content });
