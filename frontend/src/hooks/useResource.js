import { useCallback, useEffect, useState } from 'react';

// Service functions are stable imports. Optional IDs identify individual resources.
export function useResource(load, id) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({});
  const reload = useCallback(() => setVersion(n => n + 1), []);

  useEffect(() => {
    if (!load) return;
    const controller = new AbortController();
    const { signal } = controller;
    setState(previous => ({
      load, id, loading: true, error: '',
      data: previous.load === load && previous.id === id ? previous.data : null
    }));
    const pending = id === undefined ? load(signal) : load(id, signal);
    pending.then(data => {
      if (!signal.aborted) setState({ load, id, data, loading: false, error: '' });
    }).catch(error => {
      if (!signal.aborted) setState(previous => ({ ...previous, loading: false, error: error.message }));
    });
    return () => controller.abort();
  }, [load, id, version]);

  if (!load || state.load !== load || state.id !== id) return { data: null, loading: Boolean(load), error: '', reload };
  return { data: state.data, loading: state.loading, error: state.error, reload };
}
