import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bot, Briefcase, ChevronRight, GraduationCap, RotateCcw, SendHorizontal, Sparkles, Trash2, X } from 'lucide-react';
import { chatbotApi } from '../../lib/endpoints';
import type { ChatMatch } from '../../lib/types';
import { useAuth } from '../../lib/session';
import { CHAT_OPEN_EVENT } from '../../lib/chat';
import { getErrorMessage } from '../../lib/errors';
import { cn } from '../../lib/cn';

interface Msg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  matches?: ChatMatch[];
  retry?: string; // hata balonu: yeniden sorulacak mesaj
}

const OPENED_KEY = 'chat:opened';

const copy = {
  Student: {
    title: 'Kariyer Asistanı',
    greeting:
      'Merhaba! Ben kariyer asistanın. Sana uygun staj ilanlarını bulmana, başvurularını güçlendirmene ve kariyer planlamana yardımcı olabilirim. Ne arıyorsun?',
    chips: ["Ankara'da backend stajı", 'Uzaktan frontend stajları', "CV'mi nasıl güçlendiririm?"],
  },
  Company: {
    title: 'İşe Alım Asistanı',
    greeting:
      'Merhaba! Ben işe alım asistanınız. Aradığınız yetkinliklere sahip öğrencileri bulmanıza ve etkili staj ilanları yazmanıza yardımcı olabilirim. Nasıl başlayalım?',
    chips: ['React bilen öğrenciler', 'Veri bilimi adayları', 'Etkili bir staj ilanı nasıl yazılır?'],
  },
} as const;

// Markdown'u HTML'e çevirmeden işler: **kalın** → <strong>, tekli *vurgu* işaretleri ve madde imleri sadeleştirilir.
function renderText(text: string): ReactNode[] {
  const clean = text.replace(/^(\s*)[*-]\s+/gm, '$1• ');
  return clean.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
    ) : (
      part.replace(/\*([^*\n]+)\*/g, '$1').replace(/\*\*/g, '')
    ),
  );
}

function loadMessages(key: string): Msg[] {
  try {
    const raw = sessionStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Msg[]) : [];
  } catch {
    return [];
  }
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function ChatAssistant() {
  const { session } = useAuth();
  const reduce = useReducedMotion();
  const storageKey = `chat:${session?.userId ?? 'anon'}`;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>(() => loadMessages(storageKey));
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [neverOpened, setNeverOpened] = useState(() => !localStorage.getItem(OPENED_KEY));
  const fabRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  const role = session?.role ?? 'Student';
  const t = copy[role];

  useEffect(() => {
    sessionStorage.setItem(storageKey, JSON.stringify(messages));
  }, [storageKey, messages]);

  // Açılınca odak girişe, kapanınca FAB'a.
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) fabRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  }, [messages, sending, open, reduce]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const openPanel = useCallback(() => {
    setOpen(true);
    setNeverOpened(false);
    localStorage.setItem(OPENED_KEY, '1');
  }, []);

  const ask = async (text: string) => {
    setSending(true);
    try {
      const reply = await chatbotApi.ask(text);
      setMessages((m) => [...m, { id: newId(), role: 'assistant', text: reply.assistantReply, matches: reply.matches ?? undefined }]);
    } catch (e) {
      setMessages((m) => [...m, { id: newId(), role: 'assistant', text: getErrorMessage(e), retry: text }]);
    } finally {
      setSending(false);
    }
  };

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;
    setMessages((m) => [...m, { id: newId(), role: 'user', text }]);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = '';
    void ask(text);
  };

  const retry = (msg: Msg) => {
    if (sending || !msg.retry) return;
    setMessages((m) => m.filter((x) => x.id !== msg.id));
    void ask(msg.retry);
  };

  // Olay dinleyicisi her zaman en güncel send'i çağırsın.
  const sendRef = useRef(send);
  useLayoutEffect(() => { sendRef.current = send; });
  useEffect(() => {
    const onOpen = (e: Event) => {
      openPanel();
      const message = (e as CustomEvent<{ message?: string } | undefined>).detail?.message;
      if (message) sendRef.current(message);
    };
    window.addEventListener(CHAT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CHAT_OPEN_EVENT, onOpen);
  }, [openPanel]);

  const autosize = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`; // ~4 satır
  };

  const onMatchClick = () => {
    if (window.matchMedia('(max-width: 639px)').matches) setOpen(false);
  };

  if (!session) return null;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t.title}
            initial={{ opacity: 0, scale: 0.9, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="fixed inset-0 z-[60] flex origin-bottom-right flex-col overflow-hidden bg-background sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[600px] sm:max-h-[80dvh] sm:w-[400px] sm:rounded-3xl sm:border sm:border-glass-border sm:bg-glass sm:shadow-lift sm:backdrop-blur-xl"
          >
            <header className="flex items-center gap-3 border-b border-border px-4 py-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-primary to-primary-hover text-on-primary shadow-soft">
                <Bot className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-bold">{t.title}</h2>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-2 rounded-full bg-success" aria-hidden />
                  Çevrimiçi
                </p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  disabled={sending}
                  aria-label="Konuşmayı temizle"
                  title="Konuşmayı temizle"
                  className="grid size-11 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Asistanı kapat"
                className="grid size-11 place-items-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-5" aria-hidden />
              </button>
            </header>

            <div ref={listRef} role="log" aria-live="polite" aria-label="Sohbet mesajları" className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4">
              <Bubble role="assistant">{t.greeting}</Bubble>

              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {t.chips.map((c, i) => (
                    <motion.button
                      key={c}
                      type="button"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.06 }}
                      onClick={() => send(c)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-left text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary"
                    >
                      <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden />
                      {c}
                    </motion.button>
                  ))}
                </div>
              )}

              {messages.map((m) => (
                <div key={m.id} className="space-y-2">
                  <Bubble role={m.role} error={!!m.retry}>
                    {m.role === 'assistant' && !m.retry ? renderText(m.text) : m.text}
                    {m.retry && (
                      <button
                        type="button"
                        onClick={() => retry(m)}
                        disabled={sending}
                        className="mt-2 flex min-h-11 items-center gap-1.5 font-semibold underline-offset-4 hover:underline disabled:opacity-50"
                      >
                        <RotateCcw className="size-4" aria-hidden />
                        Tekrar dene
                      </button>
                    )}
                  </Bubble>
                  {m.matches && m.matches.length > 0 && (
                    <motion.ul
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                      className="ml-2 space-y-2"
                      aria-label="Önerilen sonuçlar"
                    >
                      {m.matches.map((x) => (
                        <li key={`${x.type}-${x.id}`}>
                          <Link
                            to={x.type === 'Posting' ? `/ilanlar/${x.id}` : `/profil/${x.id}`}
                            onClick={onMatchClick}
                            className="group flex min-h-11 items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-soft transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary hover:shadow-lift"
                          >
                            <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', x.type === 'Posting' ? 'bg-primary-soft text-primary' : 'bg-accent-soft text-accent')}>
                              {x.type === 'Posting' ? <Briefcase className="size-4" aria-hidden /> : <GraduationCap className="size-4" aria-hidden />}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold">{x.title}</span>
                              <span className="block truncate text-xs text-muted-foreground">{x.subtitle}</span>
                            </span>
                            <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </div>
              ))}

              {sending && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex w-fit items-center gap-1.5 rounded-2xl rounded-bl-md bg-muted px-4 py-3.5">
                  <span className="sr-only">Asistan yazıyor</span>
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      aria-hidden
                      className="size-2 rounded-full bg-muted-foreground"
                      animate={reduce ? { opacity: [0.4, 1, 0.4] } : { y: [0, -5, 0] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                    />
                  ))}
                </motion.div>
              )}
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="flex items-end gap-2 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              <label htmlFor="chat-input" className="sr-only">Mesajınız</label>
              <textarea
                id="chat-input"
                ref={inputRef}
                rows={1}
                value={input}
                disabled={sending}
                placeholder={role === 'Student' ? 'Staj ya da kariyer hakkında sor…' : 'Aday ya da ilan hakkında sor…'}
                onChange={(e) => { setInput(e.target.value); autosize(e.target); }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                className="max-h-[120px] min-h-11 flex-1 resize-none rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm leading-6 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Mesajı gönder"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-on-primary shadow-soft transition-[background-color,transform] hover:bg-primary-hover active:scale-95 disabled:opacity-50"
              >
                <SendHorizontal className="size-5" aria-hidden />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        ref={fabRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openPanel())}
        aria-label={open ? 'AI Asistanı kapat' : 'AI Asistanı aç'}
        aria-expanded={open}
        whileHover={reduce ? undefined : { scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        className={cn(
          'fixed bottom-6 right-6 z-50 max-lg:in-[body:has([data-bottom-bar])]:bottom-24 grid size-14 place-items-center rounded-full bg-linear-to-br from-primary to-primary-hover text-on-primary shadow-glow',
          open && 'max-sm:hidden',
        )}
      >
        {neverOpened && !reduce && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full bg-primary"
            animate={{ scale: [1, 1.5], opacity: [0.45, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? 'x' : 'bot'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="relative grid place-items-center"
          >
            {open ? <X className="size-6" aria-hidden /> : <Sparkles className="size-6" aria-hidden />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </>
  );
}

function Bubble({ role, error, children }: { role: Msg['role']; error?: boolean; children: ReactNode }) {
  const user = role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
        user ? 'ml-auto rounded-br-md bg-primary text-on-primary' : 'rounded-bl-md bg-muted text-foreground',
        error && 'border border-destructive/30 bg-destructive-soft text-destructive',
      )}
    >
      {children}
    </motion.div>
  );
}
