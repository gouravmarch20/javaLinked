import client from '../api/client.js';

export const getFeed = signal => client.get('/posts/feed', { signal });
export const getUserPosts = (id, signal) => client.get('/posts', { params: { userId: id }, signal });
export const createPost = content => client.post('/posts', { content });
export const likePost = id => client.post('/posts/' + id + '/likes');
export const unlikePost = id => client.delete('/posts/' + id + '/likes');
