import test from 'node:test'
import assert from 'node:assert/strict'
import { exchangeAndVerifyCoexistence } from '../server/services/coexistence-exchange.ts'
const config={appId:'1234567890',appSecret:'fake-secret'}
const candidate={wabaId:'2345678901',phoneNumberId:'3456789012'}
function mock({appId=config.appId,scope=true,phone=candidate.phoneNumberId,fail=false}={}){
  let calls=0
  const f=async (url,opts)=>{
    calls++
    assert.equal(url.origin,'https://graph.facebook.com')
    assert.equal(opts.redirect,'error')
    if(fail) throw Error('raw secret error must not escape')
    const p=url.pathname
    if(p.endsWith('/oauth/access_token')) return Response.json({access_token:'fake-token'})
    if(p.endsWith('/debug_token')) return Response.json({data:{app_id:appId,is_valid:true,scopes:scope?['whatsapp_business_management','whatsapp_business_messaging']:[]}})
    if(p.endsWith('/phone_numbers')) return Response.json({data:[{id:phone}]})
    return Response.json({id:phone})
  }
  return {f,calls:()=>calls}
}
test('exchanges once and validates both account and phone',async()=>{
  const a=mock();const r=await exchangeAndVerifyCoexistence('fake-code',candidate,config,a.f)
  assert.equal(r.accessToken,'fake-token');assert.equal(a.calls(),4)
})
test('rejects wrong app, permissions and phone',async()=>{
  await assert.rejects(exchangeAndVerifyCoexistence('fake-code',candidate,config,mock({appId:'9999999999'}).f))
  await assert.rejects(exchangeAndVerifyCoexistence('fake-code',candidate,config,mock({scope:false}).f))
  await assert.rejects(exchangeAndVerifyCoexistence('fake-code',candidate,config,mock({phone:'9999999999'}).f))
})
test('sanitizes external errors',async()=>{
  await assert.rejects(exchangeAndVerifyCoexistence('fake-code',candidate,config,mock({fail:true}).f),{message:'Meta request failed'})
})
