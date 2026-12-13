import { createContext, useContext } from 'react';

export interface ConfirmOptions { title: string; description?: string; confirmText?: string; danger?: boolean }
export const ConfirmContext = createContext<((o: ConfirmOptions) => Promise<boolean>) | null>(null);

// window.confirm yerine: const confirm = useConfirm(); if (await confirm({ title: '...' })) ...
export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm, ConfirmProvider içinde kullanılmalı');
  return ctx;
}
