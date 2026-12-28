import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { parseCoexistenceEvent } from '../shared/utils/embedded-signup.ts'
import { matchesActiveWhatsAppAccount } from '../server/services/whatsapp-routing.ts'
import { sealCandidateToken, openCandidateToken } from '../server/services/coexistence-credentials.ts'
const candidate={wabaId:'1234567890',phoneNumberId:'2345678901',businessId:null,coexistence:true}
const event=(data)=>({type:'WA_EMBEDDED_SIGNUP',event:'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING',data})
test('parses explicit coexistence v4 and v5',()=>{
  assert.deepEqual(parseCoexistenceEvent('https://www.facebook.com',JSON.stringify(event({waba_id:candidate.wabaId,phone_number_id:candidate.phoneNumberId}))),candidate)
  assert.deepEqual(parseCoexistenceEvent('https://web.facebook.com',event({messaging_account_ids:[candidate.wabaId],is_on_biz_app:true,phone_number_id:candidate.phoneNumberId})),candidate)
})
test('rejects spoofed origin, standard signup and ambiguous WABA',()=>{
  const data={waba_id:candidate.wabaId,phone_number_id:candidate.phoneNumberId}
  assert.equal(parseCoexistenceEvent('https://www.facebook.com.example.org',event(data)),null)
  assert.equal(parseCoexistenceEvent('https://www.facebook.com',{...event(data),event:'FINISH'}),null)
  assert.equal(parseCoexistenceEvent('https://www.facebook.com',event({...data,messaging_account_ids:[candidate.wabaId,'9876543210']})),null)
  assert.equal(parseCoexistenceEvent('https://www.facebook.com',event({...data,is_on_biz_app:false})),null)
})
test('routes only configured phone and WABA',()=>{
  assert.equal(matchesActiveWhatsAppAccount(candidate.wabaId,candidate.phoneNumberId,candidate.wabaId,candidate.phoneNumberId),true)
  assert.equal(matchesActiveWhatsAppAccount(candidate.wabaId,'9999999999',candidate.wabaId,candidate.phoneNumberId),false)
  assert.equal(matchesActiveWhatsAppAccount('9999999999',candidate.phoneNumberId,candidate.wabaId,candidate.phoneNumberId),false)
  assert.equal(matchesActiveWhatsAppAccount(undefined,candidate.phoneNumberId,candidate.wabaId,candidate.phoneNumberId),false)
})
test('encrypted candidate token is bound to account and app',()=>{
  const key=randomBytes(32).toString('base64')
  const sealed=sealCandidateToken('fake-test-token','1234567890',candidate,key)
  assert.equal(openCandidateToken(sealed,'1234567890',candidate,key),'fake-test-token')
  assert.throws(()=>openCandidateToken(sealed,'1234567890',{...candidate,phoneNumberId:'9999999999'},key))
  assert.throws(()=>openCandidateToken(sealed,'9999999999',candidate,key))
  assert.throws(()=>openCandidateToken(sealed,'1234567890',candidate,randomBytes(32).toString('base64')))
})
