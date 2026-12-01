// Failed sign-ins per email, kept in this server process' memory.
// Good enough for one small instance: it resets on restart and is not shared
// between instances.
const MAX_FAILURES = 5
const WINDOW_MS = 10 * 60 * 1000
const MAX_TRACKED_EMAILS = 10_000

const failures = new Map<string, number[]>()

function recentFailures(email: string): number[] {
  const cutoff = Date.now() - WINDOW_MS
  return (failures.get(email) ?? []).filter(time => time > cutoff)
}

/** Seconds until `email` may try to sign in again; 0 when it is not blocked. */
export function signInRetryAfter(email: string): number {
  const recent = recentFailures(email)
  if (recent.length < MAX_FAILURES) return 0
  return Math.ceil((recent[0]! + WINDOW_MS - Date.now()) / 1000)
}

export function recordFailedSignIn(email: string): void {
  const recent = [...recentFailures(email), Date.now()]
  // Re-insert so the map stays ordered by latest failure, oldest first.
  failures.delete(email)
  failures.set(email, recent)

  // Keep memory bounded: forget the emails that failed longest ago.
  for (const stale of failures.keys()) {
    if (failures.size <= MAX_TRACKED_EMAILS) break
    failures.delete(stale)
  }
}

export function clearFailedSignIns(email: string): void {
  failures.delete(email)
}
