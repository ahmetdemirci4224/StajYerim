import type { ApplicationStatus, InvitationStatus, WorkModel } from './types';

export const workModelLabel: Record<WorkModel, string> = {
  Remote: 'Uzaktan',
  Hybrid: 'Hibrit',
  'On-Site': 'Ofisten',
};

export const applicationStatusLabel: Record<ApplicationStatus, string> = {
  Pending: 'Bekliyor',
  InReview: 'İnceleniyor',
  Accepted: 'Kabul Edildi',
  Rejected: 'Reddedildi',
};

export const invitationStatusLabel: Record<InvitationStatus, string> = {
  Pending: 'Bekliyor',
  Accepted: 'Kabul Edildi',
  Declined: 'Reddedildi',
};

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function timeAgo(iso: string) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  const rtf = new Intl.RelativeTimeFormat('tr', { numeric: 'auto' });
  if (diff < 60) return 'az önce';
  if (diff < 3600) return rtf.format(-Math.floor(diff / 60), 'minute');
  if (diff < 86400) return rtf.format(-Math.floor(diff / 3600), 'hour');
  if (diff < 2592000) return rtf.format(-Math.floor(diff / 86400), 'day');
  return formatDate(iso);
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toLocaleUpperCase('tr-TR'))
    .join('');
}
