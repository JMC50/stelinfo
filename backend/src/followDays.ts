const DAY_MS = 86_400_000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * Days since a Chzzk follow date, counting the follow day itself as day 1.
 * Chzzk sends "YYYY-MM-DD HH:mm:ss" in Korean time, so both sides are compared
 * as Korean calendar dates regardless of the server's own timezone. Ticks
 * over at midnight KST, not 24h after the exact follow time.
 * Keep in sync with frontend/src/lib/followDays.ts.
 */
export function followDaysSince(followDate: string, now: number = Date.now()): number {
    const followDay = Date.parse(`${followDate.slice(0, 10)}T00:00:00Z`) / DAY_MS;
    const today = Math.floor((now + KST_OFFSET_MS) / DAY_MS);
    return today - followDay + 1;
}
