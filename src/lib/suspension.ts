/**
 * What the API says when an admin has suspended the account. It is kept in
 * session storage so the dialog still appears after the redirect to the sign-in
 * page, and announced as an event so it appears at once on a page that does not
 * reload.
 */
export const SUSPENDED_EVENT = "wscf:account-suspended";
const STORAGE_KEY = "wscf-suspension";

export interface SuspensionInfo {
  reason: string | null;
  supportEmail: string;
}

export function announceSuspension(info: SuspensionInfo) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(info));
  window.dispatchEvent(new CustomEvent(SUSPENDED_EVENT, { detail: info }));
}

export function readSuspension(): SuspensionInfo | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SuspensionInfo) : null;
  } catch {
    return null;
  }
}

export function clearSuspension() {
  sessionStorage.removeItem(STORAGE_KEY);
}

/** An error the app has already explained with the suspension dialog. */
export function isSuspensionError(error: unknown) {
  return (
    error instanceof Error &&
    (error as Error & { code?: string }).code === "ACCOUNT_SUSPENDED"
  );
}
