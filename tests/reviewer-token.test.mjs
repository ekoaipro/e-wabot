import test from 'node:test'
import assert from 'node:assert/strict'
import { equalSecret, makeReviewerToken, verifyReviewerToken, REVIEWER_SESSION_SECONDS } from '../server/utils/reviewer-token.ts'

const password = 'test-reviewer-password-only-123456'
const secret = 'test-session-secret-only-1234567890'
const now = 1800000000000
test('reviewer token works and expires', () => {
  const token = makeReviewerToken(password, secret, now)
  assert.equal(verifyReviewerToken(token, password, secret, now), true)
  assert.equal(verifyReviewerToken(token, password, secret, now + REVIEWER_SESSION_SECONDS * 1000), false)
})
test('rejects tampering, disabled access and rotation', () => {
  const token = makeReviewerToken(password, secret, now)
  assert.equal(verifyReviewerToken(token.slice(0, -1) + (token.endsWith('A') ? 'B' : 'A'), password, secret, now), false)
  assert.equal(verifyReviewerToken(token, '', secret, now), false)
  assert.equal(verifyReviewerToken(token, password + 'changed', secret, now), false)
  assert.equal(verifyReviewerToken(token, password, secret + 'changed', now), false)
  assert.equal(verifyReviewerToken('admin=true', password, secret, now), false)
  assert.equal(verifyReviewerToken(token, password, secret, now - 1000), false)
})
test('constant length comparisons and unique sessions', () => {
  assert.equal(equalSecret('abc', 'abc'), true)
  assert.equal(equalSecret('abc', 'abcd'), false)
  assert.notEqual(makeReviewerToken(password, secret, now), makeReviewerToken(password, secret, now))
})
