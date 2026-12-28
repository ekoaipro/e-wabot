import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import type { SignupCandidate } from '../../shared/utils/embedded-signup'

type CandidateBinding = Pick<SignupCandidate, 'wabaId' | 'phoneNumberId'>
function keyFromBase64(key: string): Buffer {
  const decoded = Buffer.from(key, 'base64')
  if (decoded.length !== 32 || decoded.toString('base64') !== key) throw new Error('Invalid candidate encryption key')
  return decoded
}
function binding(appId: string, candidate: CandidateBinding) {
  return Buffer.from(JSON.stringify(['ewabot-coexistence-v1', appId, candidate.wabaId, candidate.phoneNumberId]))
}
export function sealCandidateToken(token: string, appId: string, candidate: CandidateBinding, key: string): string {
  if (!token || token.length > 8192) throw new Error('Invalid candidate token')
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', keyFromBase64(key), iv)
  cipher.setAAD(binding(appId, candidate))
  const ciphertext = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()])
  return ['v1', iv.toString('base64url'), cipher.getAuthTag().toString('base64url'), ciphertext.toString('base64url')].join('.')
}
export function openCandidateToken(sealed: string, appId: string, candidate: CandidateBinding, key: string): string {
  const [version, nonce, tag, encrypted, ...rest] = sealed.split('.')
  if (version !== 'v1' || !nonce || !tag || !encrypted || rest.length) throw new Error('Invalid encrypted credential')
  const iv = Buffer.from(nonce, 'base64url')
  const authTag = Buffer.from(tag, 'base64url')
  if (iv.length !== 12 || authTag.length !== 16) throw new Error('Invalid encrypted credential')
  const decipher = createDecipheriv('aes-256-gcm', keyFromBase64(key), iv)
  decipher.setAAD(binding(appId, candidate))
  decipher.setAuthTag(authTag)
  return Buffer.concat([decipher.update(Buffer.from(encrypted, 'base64url')), decipher.final()]).toString('utf8')
}
