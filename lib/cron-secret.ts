// lib/cron-secret.ts
// Fail-closed authentication check for cron routes.
//
// A missing, empty, or placeholder CRON_SECRET is a server
// misconfiguration ('misconfigured'), never a credential that a
// request can match — previously an unset secret made the expected
// header the literal "Bearer undefined". A wrong or missing
// Authorization header is 'unauthorized'. The comparison is
// timing-safe, and neither the secret nor the header is ever
// logged or returned.
import crypto from 'crypto'

const PLACEHOLDER_SECRET = 'your-random-secret-here'

export type CronAuthResult = 'ok' | 'unauthorized' | 'misconfigured'

export function checkCronAuth(
  authHeader: string | null,
  cronSecret: string | undefined
): CronAuthResult {
  if (
    !cronSecret ||
    cronSecret.trim() === '' ||
    cronSecret.trim() === PLACEHOLDER_SECRET
  ) {
    return 'misconfigured'
  }
  if (!authHeader) {
    return 'unauthorized'
  }
  // Hash both sides first so timingSafeEqual always compares
  // fixed-length buffers and leaks neither length nor content.
  const expected = crypto
    .createHash('sha256')
    .update(`Bearer ${cronSecret}`)
    .digest()
  const actual = crypto.createHash('sha256').update(authHeader).digest()
  return crypto.timingSafeEqual(actual, expected) ? 'ok' : 'unauthorized'
}
