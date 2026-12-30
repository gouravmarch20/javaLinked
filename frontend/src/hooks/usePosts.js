import { useResource } from './useResource.js';
import { useAction } from './useAction.js';
import * as posts from '../services/postService.js';

export const usePosts = () => useResource(posts.getFeed);
export const useUserPosts = id => useResource(id ? posts.getUserPosts : null, id);

export function useCreatePost() {
  const action = useAction();
  return { ...action, publish: content => action.run(() => posts.createPost(content.trim())) };
}

export function usePostLike(post) {
  const action = useAction();
  const toggle = () => action.run(() => post.likedByMe ? posts.unlikePost(post.id) : posts.likePost(post.id));
  return { ...action, toggle };
}
