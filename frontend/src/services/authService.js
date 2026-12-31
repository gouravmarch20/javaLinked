import client from '../api/client.js';

export const signup = credentials => client.post('/auth/signup', credentials, { publicRequest: true });
export const login = credentials => client.post('/auth/login', credentials, { publicRequest: true, responseType: 'text' });
