export default defineEventHandler(async (event) => {
  const session = await useAdminSession(event)
  await session.update({ reviewer: false })
  return { ok: true }
})
