import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, CalendarCheck, Mail, Pencil, Send, Sparkles, Star, UserX } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Avatar, Badge, Card, EmptyState, Skeleton, SkillLevel } from '../../components/ui/Display';
import { fadeUp, stagger } from '../../components/motion/variants';
import { InviteModal } from '../company/InviteModal';
import { studentApi } from '../../lib/endpoints';
import { useAuth } from '../../lib/session';
import { useQuery } from '../../lib/useQuery';
import { levelLabel } from './profileUtils';
import { LinkButton } from './LinkButton';
import { PreferenceChips, ProfileLinks } from './ProfileFacts';

export default function PublicProfilePage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [inviteOpen, setInviteOpen] = useState(false);
  const { data: p, loading, error } = useQuery(() => studentApi.profileById(id), [id], { enabled: !!id });

  const isCompany = session?.role === 'Company';
  const isSelf = !!session && session.userId === Number(id);

  // Yetenekler seviyeye göre gruplanır (Uzman → Başlangıç).
  const groups = [5, 4, 3, 2, 1]
    .map((lvl) => ({ lvl, skills: (p?.skills ?? []).filter((s) => s.proficiencyLevel === lvl).sort((a, b) => a.skillName.localeCompare(b.skillName, 'tr')) }))
    .filter((g) => g.skills.length);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Button variant="ghost" size="sm" className="-ml-3 mb-6 h-11" leftIcon={<ArrowLeft className="size-4" />} onClick={() => navigate(-1)}>
        Geri
      </Button>

      {loading ? (
        <div aria-busy="true" aria-label="Profil yükleniyor" className="space-y-6">
          <Skeleton className="h-64 rounded-2xl" />
          <div className="grid gap-6 md:grid-cols-3">
            <Skeleton className="h-48 rounded-2xl md:col-span-2" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
        </div>
      ) : error || !p ? (
        <Card>
          <EmptyState
            icon={<UserX />}
            title="Profil bulunamadı"
            description="Bu öğrenci henüz profil oluşturmamış olabilir ya da bağlantı hatalı."
            action={<Button variant="outline" onClick={() => navigate(-1)}>Geri dön</Button>}
          />
        </Card>
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
          <motion.div variants={fadeUp}>
            <Card className="overflow-hidden">
              <div className="relative h-36 overflow-hidden bg-linear-to-br from-primary via-primary/70 to-accent sm:h-44" aria-hidden>
                <div className="absolute -right-10 -top-16 size-64 rounded-full bg-white/15 blur-2xl" />
                <div className="absolute bottom-0 left-1/4 size-40 rounded-full bg-accent/40 blur-3xl" />
              </div>
              <div className="px-6 pb-6 sm:px-8">
                <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
                  <Avatar name={p.fullName} size="xl" className="ring-4 ring-card" />
                  <div className="flex flex-wrap gap-2">
                    {isCompany && (
                      <Button variant="accent" size="lg" leftIcon={<Send className="size-4.5" />} onClick={() => setInviteOpen(true)}>Davet Gönder</Button>
                    )}
                    {isSelf && <LinkButton to="/ogrenci?tab=profil" variant="outline" icon={<Pencil className="size-4" aria-hidden />}>Profili Düzenle</LinkButton>}
                  </div>
                </div>
                <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">{p.fullName}</h1>
                <p className="mt-1 text-muted-foreground">{p.department} · {p.university}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {p.gpa != null && <Badge tone="success"><Star className="size-3.5" aria-hidden />GPA {p.gpa.toFixed(2)}</Badge>}
                  {p.graduationYear != null && <Badge><CalendarCheck className="size-3.5" aria-hidden />{p.graduationYear} mezunu</Badge>}
                  {(isCompany || isSelf) && p.email && (
                    <a href={`mailto:${p.email}`} className="inline-flex min-h-11 items-center gap-1.5 px-1 text-sm font-medium text-primary hover:underline">
                      <Mail className="size-4" aria-hidden />{p.email}
                    </a>
                  )}
                </div>
                <div className="mt-5"><ProfileLinks profile={p} /></div>
              </div>
            </Card>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            <motion.div variants={fadeUp} className="space-y-6 md:col-span-2">
              <Card className="p-6">
                <h2 className="mb-3 text-lg font-bold">Hakkımda</h2>
                <p className="whitespace-pre-line leading-relaxed text-foreground/90">{p.bio || <span className="text-muted-foreground">Henüz bir açıklama eklenmemiş.</span>}</p>
              </Card>
              <Card className="p-6">
                <h2 className="mb-4 text-lg font-bold">Yetenekler</h2>
                {groups.length === 0 ? (
                  <EmptyState className="py-6" icon={<Sparkles />} title="Yetenek eklenmemiş" />
                ) : (
                  <div className="space-y-5">
                    {groups.map((g) => (
                      <div key={g.lvl}>
                        <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          {levelLabel(g.lvl)} <SkillLevel level={g.lvl} />
                        </h3>
                        <ul className="flex flex-wrap gap-2">
                          {g.skills.map((s) => (
                            <li key={s.skillId} className="rounded-xl border border-border bg-background/60 px-3 py-1.5 text-sm font-medium">{s.skillName}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
            <motion.div variants={fadeUp}>
              <Card glass className="p-6">
                <h2 className="mb-3 text-lg font-bold">Staj tercihleri</h2>
                <PreferenceChips profile={p} />
              </Card>
            </motion.div>
          </div>
        </motion.div>
      )}

      {isCompany && p && (
        <InviteModal open={inviteOpen} onClose={() => setInviteOpen(false)} student={{ studentId: Number(id), fullName: p.fullName }} onSent={() => setInviteOpen(false)} />
      )}
    </div>
  );
}
