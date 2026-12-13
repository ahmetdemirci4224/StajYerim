import { workModelLabel } from '../../lib/format';
import type { StudentProfile, WorkModel } from '../../lib/types';

export const levelLabels = ['Başlangıç', 'Temel', 'Orta', 'İleri', 'Uzman'] as const;
export const levelLabel = (level: number) => levelLabels[Math.min(5, Math.max(1, level)) - 1];

// Backend profil yokken 400 + bu mesajı döner: hata değil, karşılama (onboarding) durumu.
export const isNoProfileError = (msg: string | null) => !!msg && msg.includes('henüz oluşturmamış');

export const splitRoles = (roles: string | null) =>
  (roles ?? '').split(',').map((r) => r.trim()).filter(Boolean);

export const workModelText = (m: string | null) => (m ? workModelLabel[m as WorkModel] ?? m : null);

export type CompletionKey = 'education' | 'gpa' | 'graduation' | 'bio' | 'links' | 'preferences' | 'skills';

export function profileChecklist(p: StudentProfile): { key: CompletionKey; label: string; done: boolean }[] {
  return [
    { key: 'education', label: 'Üniversite ve bölüm', done: !!p.university && !!p.department },
    { key: 'gpa', label: 'Not ortalaması (GPA)', done: p.gpa != null },
    { key: 'graduation', label: 'Mezuniyet yılı', done: p.graduationYear != null },
    { key: 'bio', label: 'Hakkımda yazısı', done: !!p.bio?.trim() },
    { key: 'links', label: 'GitHub veya LinkedIn', done: !!p.githubUrl || !!p.linkedinUrl },
    { key: 'preferences', label: 'Staj tercihleri (şehir, model, roller)', done: !!p.preferredLocation || !!p.preferredWorkModel || !!p.interestedRoles },
    { key: 'skills', label: 'En az 3 yetenek', done: p.skills.length >= 3 },
  ];
}

export const completionPercent = (p: StudentProfile) => {
  const items = profileChecklist(p);
  return Math.round((items.filter((i) => i.done).length / items.length) * 100);
};
