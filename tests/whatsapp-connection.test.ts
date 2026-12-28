import assert from 'node:assert/strict'
import { test } from 'node:test'
import { inspectWhatsAppConnection, subscribeWhatsAppAccount } from '../server/services/whatsapp-connection.ts'

const cfg = { whatsappBusinessAccountId: '123456', whatsappAppId: '234567', whatsappPhoneNumberId: '345678', whatsappAppSecret: 'fake-secret', whatsappAccessToken: 'fake-token' }
test('verifies target before writing, and checks subscription after', async (t) => {
  let connected = false
  t.mock.method(globalThis, 'fetch', async (url: URL, options: RequestInit) => {
    if (url.pathname.endsWith('debug_token')) return Response.json({data:{is_valid:true,app_id:cfg.whatsappAppId,scopes:['whatsapp_business_management','whatsapp_business_messaging']}})
    if (url.pathname.endsWith('phone_numbers')) return Response.json({data:[{id:cfg.whatsappPhoneNumberId}]})
    if (options.method === 'POST') { connected = true; return Response.json({success:true}) }
    return Response.json({data:connected ? [{whatsapp_business_api_data:{id:cfg.whatsappAppId}}] : []})
  })
  assert.equal((await inspectWhatsAppConnection(cfg)).canSubscribe, true)
  const result = await subscribeWhatsAppAccount(cfg)
  assert.equal(result.verified, true)
  assert.equal(result.changed, true)
})
test('wrong app token cannot subscribe', async (t) => {
  let writes = 0
  t.mock.method(globalThis, 'fetch', async (url: URL, options: RequestInit) => {
    if (options.method === 'POST') writes++
    if (url.pathname.endsWith('debug_token')) return Response.json({data:{is_valid:true,app_id:'999999',scopes:['whatsapp_business_management']}})
    if (url.pathname.endsWith('phone_numbers')) return Response.json({data:[{id:cfg.whatsappPhoneNumberId}]})
    return Response.json({data:[]})
  })
  assert.equal((await subscribeWhatsAppAccount(cfg)).verified, false)
  assert.equal(writes, 0)
})
test('expired and inaccessible Graph data are reported without raw credentials', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({error:{code:190,message:'fake-token'}},{status:400}))
  const result = await inspectWhatsAppConnection(cfg)
  assert.equal(result.canSubscribe,false)
  assert.equal(result.errors.token?.code,190)
  assert.equal(JSON.stringify(result).includes('fake-token'),false)
})
