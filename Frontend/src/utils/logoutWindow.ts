export const LOGOUT_WINDOW_LABEL = '4:00 PM - 10:00 PM IST';
export const LOGOUT_WINDOW_DENIED_MESSAGE =
  'Logout is only allowed between 4:00 PM and 10:00 PM IST. Your session remains active.';

/** Returns true when current IST (Asia/Kolkata) time is between 4:00 PM (16:00) and 10:00 PM (22:00) inclusive. */
export function isWithinLogoutWindowIST(date: Date = new Date()): boolean {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  const totalMinutes = hour * 60 + minute;

  return totalMinutes >= 16 * 60 && totalMinutes <= 22 * 60;
}

export async function runSafeLogout(
  logoutFn: () => Promise<boolean | void>,
  onSuccess: () => void,
  onBlocked: (message: string) => void
): Promise<void> {
  try {
    await logoutFn();
    onSuccess();
  } catch (err: any) {
    onBlocked(err?.message || LOGOUT_WINDOW_DENIED_MESSAGE);
  }
}
