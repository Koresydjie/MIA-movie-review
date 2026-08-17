import { api } from './api';
import { sessionStore } from '../store/session';

export async function login(credentials) {
  const response = await api.post('/auth/login', credentials);
  const session = response.data?.data;

  if (session?.token && session?.user) {
    sessionStore.setSession(session);
  }

  return response.data;
}

export async function me() {
  const response = await api.get('/auth/me');

  return response.data;
}

export function logout() {
  sessionStore.clear();
}
