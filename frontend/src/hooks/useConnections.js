import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getProfiles } from '../services/profileService.js';
import * as network from '../services/connectionService.js';

const emptyLists = { profiles: [], discover: [], incoming: [], outgoing: [], connections: [] };

export function useConnections() {
  const { user } = useAuth();
  const [lists, setLists] = useState(emptyLists);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const active = useRef(0);

  const refresh = useCallback(async (signal) => {
    const revision = ++active.current;
    setLoading(true);
    const loaders = {
      profiles: getProfiles,
      discover: network.discover,
      incoming: network.incoming,
      outgoing: network.outgoing,
      connections: signal => network.connections(user.id, signal)
    };
    const results = await Promise.allSettled(Object.entries(loaders).map(async ([key, load]) => {
      const data = await load(signal);
      return [key, Array.isArray(data) ? data : []];
    }));
    if (signal?.aborted || revision !== active.current) return;
    const nextLists = {}, nextErrors = {};
    results.forEach((result, i) => {
      if (result.status === 'fulfilled') {
        nextLists[result.value[0]] = result.value[1];
      } else {
        nextErrors[Object.keys(loaders)[i]] = result.reason.message;
      }
    });
    setLists(previous => ({ ...previous, ...nextLists }));
    setErrors(nextErrors);
    setLoading(false);
  }, [user.id]);

  useEffect(() => {
    const controller = new AbortController();
    refresh(controller.signal);
    return () => {
      controller.abort();
      active.current++;
    };
  }, [refresh]);

  const profileFor = id => (user.id === id ? user : lists.profiles.find(profile => profile.id === id)) || { id, name: 'User #' + id };
  const personFor = person => lists.profiles.find(profile => profile.id === person.userId) || { id: person.userId, name: person.name };

  async function changeConnection(action, userId) {
    const actions = {
      connect: [network.connect, 'Connection request sent.'],
      accept: [network.accept, 'Connection accepted.'],
      reject: [network.reject, 'Request declined.'],
      cancel: [network.cancel, 'Connection request cancelled.'],
      remove: [network.remove, 'Connection removed.']
    };
    const [perform, message] = actions[action];
    await perform(userId);
    setNotice(message);
    await refresh();
  }

  return { ...lists, errors, loading, refresh, profileFor, personFor, changeConnection, notice, setNotice };
}
