import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { AuthContext, getToken, parseSession, TOKEN_KEY, type Session } from './session';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => {
    const s = parseSession(getToken());
    if (!s) localStorage.removeItem(TOKEN_KEY);
    return s;
  });

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('role'); // eski sürümden kalan anahtar
    setSession(null);
  }, []);

  const login = useCallback((token: string) => {
    const s = parseSession(token);
    if (s) {
      localStorage.setItem(TOKEN_KEY, token);
      setSession(s);
    }
    return s;
  }, []);

  useEffect(() => {
    const onExpired = () => {
      logout();
      toast.warning('Oturum süreniz doldu. Lütfen tekrar giriş yapın.', { id: 'auth-expired' });
    };
    window.addEventListener('auth:expired', onExpired);
    // Token süresi dolduğunda sekme açık olsa bile çıkış yap.
    const timer = session ? window.setTimeout(onExpired, session.expiresAt - Date.now()) : undefined;
    return () => {
      window.removeEventListener('auth:expired', onExpired);
      window.clearTimeout(timer);
    };
  }, [session, logout]);

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
