export default defineEventHandler((event) => {
  protectReviewerMutation(event)
  reviewerLogout(event)
  return { ok: true }
})
