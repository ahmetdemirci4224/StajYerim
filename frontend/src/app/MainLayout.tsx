import { lazy, Suspense } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { useAuth } from '../lib/session';
import { PageTransition } from '../components/motion';
import { Navbar } from '../features/shell/Navbar';
import { Footer } from '../features/shell/Footer';
import { PageLoader } from './PageLoader';

const ChatAssistant = lazy(() => import('../features/chatbot/ChatAssistant'));

export function MainLayout() {
  const { session } = useAuth();
  const location = useLocation();
  const outlet = useOutlet();
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
        İçeriğe geç
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo({ top: 0 })}>
          <PageTransition key={location.pathname}>
            <Suspense fallback={<PageLoader />}>{outlet}</Suspense>
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
      {session && (
        <Suspense fallback={null}>
          <ChatAssistant />
        </Suspense>
      )}
    </div>
  );
}
