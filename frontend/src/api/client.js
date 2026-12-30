import axios from 'axios';

export const tokenKey = 'network-token';
export const expiredEvent = 'network:session-expired';

const client = axios.create({
  baseURL: '/api/v1',
  timeout: 30000,
  headers: { Accept: 'application/json, text/plain' }
});

client.interceptors.request.use(config => {
  const token = !config.publicRequest && sessionStorage.getItem(tokenKey);
  if (token) config.headers.set('Authorization', 'Bearer ' + token);
  return config;
}, undefined, { synchronous: true });

client.interceptors.response.use(response => response.data, error => {
  if (axios.isCancel(error)) return Promise.reject(error);
  const { status = 0, data } = error.response || {};
  const token = sessionStorage.getItem(tokenKey);
  // A late response from a previous login must not end a new session.
  if (status === 401 && token && error.config?.headers?.get('Authorization') === 'Bearer ' + token) {
    sessionStorage.removeItem(tokenKey);
    window.dispatchEvent(new Event(expiredEvent));
  }
  const message = data?.message || data?.error ||
    (error.code === 'ECONNABORTED' ? 'Request timed out. Please retry.' :
      !status ? 'Could not reach the API gateway.' :
      status >= 500 ? 'Backend service unavailable.' : 'Request failed (' + status + ')');
  return Promise.reject(Object.assign(new Error(message), { status }));
});

export default client;
