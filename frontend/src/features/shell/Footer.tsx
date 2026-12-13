import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { useAuth } from '../../lib/session';

const columns = [
  {
    title: 'Platform',
    links: [
      { to: '/ilanlar', label: 'İlanlar' },
      { to: '/kayit', label: 'Kayıt Ol' },
      { to: '/giris', label: 'Giriş Yap' },
    ],
  },
  {
    title: 'Öğrenciler',
    links: [
      { to: '/ilanlar', label: 'Staj ilanlarını keşfet' },
      { to: '/kayit', label: 'Öğrenci hesabı oluştur' },
      { to: '/ogrenci', label: 'Öğrenci paneli' },
    ],
  },
  {
    title: 'Şirketler',
    links: [
      { to: '/kayit', label: 'Şirket hesabı oluştur' },
      { to: '/sirket', label: 'İlan yayınla' },
      { to: '/sirket?tab=adaylar', label: 'Aday keşfet' },
    ],
  },
];

const GUEST_ONLY = new Set(['/kayit', '/giris']);

export function Footer() {
  const { session } = useAuth();
  return (
    <footer className="mt-16 border-t border-border bg-card/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Öğrencileri yeteneklerine en uygun stajlarla, şirketleri geleceğin ekip arkadaşlarıyla buluşturuyoruz.
          </p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="text-sm font-bold">{c.title}</h2>
            <ul className="mt-2">
              {c.links.filter((l) => !session || !GUEST_ONLY.has(l.to)).map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-foreground md:min-h-9">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-muted-foreground sm:px-6">© 2026 StajYerim. Tüm hakları saklıdır.</p>
      </div>
    </footer>
  );
}
