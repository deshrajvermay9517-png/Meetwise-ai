// lib/cron-secret.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
// @ts-expect-error -- node --test runs this file directly, so the
// import needs the explicit .ts extension that tsc would reject.
import { checkCronAuth } from './cron-secret.ts'

const SECRET = 'test-secret-value'

test('missing secret is misconfigured, even for "Bearer undefined"', () => {
  assert.equal(checkCronAuth('Bearer undefined', undefined), 'misconfigured')
  assert.equal(checkCronAuth(null, undefined), 'misconfigured')
})

test('empty or whitespace secret is misconfigured', () => {
  assert.equal(checkCronAuth('Bearer ', ''), 'misconfigured')
  assert.equal(checkCronAuth('Bearer    ', '   '), 'misconfigured')
})

test('placeholder secret is misconfigured', () => {
  assert.equal(
    checkCronAuth('Bearer your-random-secret-here', 'your-random-secret-here'),
    'misconfigured'
  )
})

test('wrong secret is unauthorized', () => {
  assert.equal(checkCronAuth('Bearer wrong-secret', SECRET), 'unauthorized')
})

test('missing header is unauthorized', () => {
  assert.equal(checkCronAuth(null, SECRET), 'unauthorized')
})

test('correct secret is ok', () => {
  assert.equal(checkCronAuth(`Bearer ${SECRET}`, SECRET), 'ok')
})

test('result never contains the secret', () => {
  for (const header of [null, 'Bearer wrong-secret', `Bearer ${SECRET}`]) {
    assert.ok(!checkCronAuth(header, SECRET).includes(SECRET))
  }
})
