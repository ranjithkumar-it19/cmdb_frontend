import type { User } from '../types';

// Minimal Zustand-like store using React state patterns
// Using localStorage for persistence

export function getStoredToken(): string | null {
  return localStorage.getItem('atlas_token');
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem('atlas_user');
  if (raw) {
    try { return JSON.parse(raw); } catch { return null; }
  }
  return null;
}

export function setAuth(token: string, user: User) {
  localStorage.setItem('atlas_token', token);
  localStorage.setItem('atlas_user', JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem('atlas_token');
  localStorage.removeItem('atlas_user');
}

export function isAuthenticated(): boolean {
  return !!getStoredToken();
}
