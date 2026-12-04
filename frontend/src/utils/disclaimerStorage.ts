import type { UserId } from '../types/auth.types';

const DISCLAIMER_STORAGE_PREFIX = 'nc_disclaimer_accepted:';

function buildDisclaimerStorageKey(userId: UserId): string {
  return `${DISCLAIMER_STORAGE_PREFIX}${userId}`;
}

export function hasAcceptedDisclaimerLocally(userId: UserId): boolean {
  try {
    return window.localStorage.getItem(buildDisclaimerStorageKey(userId)) === 'true';
  } catch {
    return false;
  }
}

export function markDisclaimerAcceptedLocally(userId: UserId): void {
  try {
    window.localStorage.setItem(buildDisclaimerStorageKey(userId), 'true');
  } catch {
    // Abaikan jika browser membatasi akses storage
  }
}
