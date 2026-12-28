export default defineEventHandler((event) => {
  protectReviewerRequest(event)
  return { authenticated: reviewerAuthenticated(event) }
})
