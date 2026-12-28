import assert from 'node:assert/strict'
import { test } from 'node:test'
import { classifyGraphError, retryDeadline } from '../server/services/delivery-policy.ts'

test('only explicit Graph rejections are retryable', () => {
  assert.deepEqual(classifyGraphError({statusCode: 400, data: {error: {code: 190}}}), {status: 'failed', errorCode: 190})
  for (const error of [new Error('timeout'), {statusCode: 500, data: {error: {code: 2}}}, {statusCode: 400}, {statusCode: 408, data: {error: {code: 2}}}]) {
    assert.equal(classifyGraphError(error).status, 'unknown')
  }
})
test('missing, stale or future timestamp never allows manual retry', () => {
  const now = 1800000000000
  assert.equal(retryDeadline(undefined, now), null)
  assert.equal(retryDeadline(String(now / 1000 + 1), now), null)
  assert.equal(retryDeadline(String(now / 1000 - 24 * 3600), now), null)
  assert.equal(retryDeadline(String(now / 1000), now)?.getTime(), now + 23 * 3600000)
})
