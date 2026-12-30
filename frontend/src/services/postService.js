import client from '../api/client.js';

export const getFeed = signal => client.get('/posts/core/feed', { signal });
export const getUserPosts = (id, signal) => client.get('/posts/core/post/' + id + '/allPosts', { signal });
export const createPost = content => client.post('/posts/core', { content });
export const likePost = id => client.post('/posts/likes/' + id);
export const unlikePost = id => client.delete('/posts/likes/' + id);
