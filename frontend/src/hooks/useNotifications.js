import { getInbox } from '../services/notificationService.js';
import { useResource } from './useResource.js';

export const useNotifications = () => useResource(getInbox);
