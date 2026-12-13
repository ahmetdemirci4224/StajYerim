import { Briefcase, Building2, MapPin } from 'lucide-react';
import { Badge } from '../../components/ui/Display';
import { GithubIcon, LinkedinIcon } from '../../components/ui/icons';
import type { StudentProfile } from '../../lib/types';
import { splitRoles, workModelText } from './profileUtils';

// Profil özeti (panel) ve herkese açık profil sayfası tarafından ortak kullanılır.
export function ProfileLinks({ profile }: { profile: StudentProfile }) {
  if (!profile.githubUrl && !profile.linkedinUrl) return null;
  const cls = 'inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold transition-colors hover:bg-muted';
  return (
    <div className="flex flex-wrap gap-2">
      {profile.githubUrl && (
        <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className={cls}>
          <GithubIcon className="size-4.5" /> GitHub<span className="sr-only"> (yeni sekmede açılır)</span>
        </a>
      )}
      {profile.linkedinUrl && (
        <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className={cls}>
          <LinkedinIcon className="size-4.5" /> LinkedIn<span className="sr-only"> (yeni sekmede açılır)</span>
        </a>
      )}
    </div>
  );
}

export function PreferenceChips({ profile }: { profile: StudentProfile }) {
  const roles = splitRoles(profile.interestedRoles);
  const model = workModelText(profile.preferredWorkModel);
  if (!profile.preferredLocation && !model && roles.length === 0) {
    return <p className="text-sm text-muted-foreground">Tercih belirtilmemiş.</p>;
  }
  return (
    <div className="flex flex-wrap gap-2">
      {profile.preferredLocation && <Badge tone="neutral" className="py-1.5"><MapPin className="size-3.5" aria-hidden />{profile.preferredLocation}</Badge>}
      {model && <Badge tone="accent" className="py-1.5"><Building2 className="size-3.5" aria-hidden />{model}</Badge>}
      {roles.map((r) => <Badge key={r} tone="primary" className="py-1.5"><Briefcase className="size-3.5" aria-hidden />{r}</Badge>)}
    </div>
  );
}
