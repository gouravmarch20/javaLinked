import { useResource } from './useResource.js';
import { useAction } from './useAction.js';
import { getComments, addComment } from '../services/commentService.js';

export function useComments(id) {
  const resource = useResource(getComments, id);
  const action = useAction();
  async function submitComment(content) {
    const saved = await action.run(() => addComment(id, content.trim()));
    if (saved) resource.reload();
    return saved;
  }
  return { ...resource, action, submitComment };
}
