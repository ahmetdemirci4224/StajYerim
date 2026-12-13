import { createContext, useContext } from 'react';
import { jwtDecode } from 'jwt-decode';
import type { Role } from './types';

export const TOKEN_KEY = 'token';
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

interface JwtPayload {
  sub: string;
  email: string;
  FullName: string;
  exp: number;
  [ROLE_CLAIM]: Role;
}

export interface Session {
  token: string;
  userId: number;
  email: string;
  fullName: string;
  role: Role;
  expiresAt: number;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Rol e-postadan tahmin edilmez, imzalı token'dan okunur. Süresi geçmişse oturum yok sayılır.
export function parseSession(token: string | null): Session | null {
  if (!token) return null;
  try {
    const p = jwtDecode<JwtPayload>(token);
    const expiresAt = p.exp * 1000;
    if (expiresAt <= Date.now()) return null;
    return { token, userId: Number(p.sub), email: p.email, fullName: p.FullName, role: p[ROLE_CLAIM], expiresAt };
  } catch {
    return null;
  }
}

export function homePathFor(role: Role) {
  return role === 'Student' ? '/ogrenci' : '/sirket';
}

export interface AuthContextValue {
  session: Session | null;
  login: (token: string) => Session | null;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth, AuthProvider içinde kullanılmalı');
  return ctx;
}
