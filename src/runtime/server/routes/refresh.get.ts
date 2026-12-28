import { defineEventHandler, setResponseStatus } from 'nuxt/server'
import { refreshSession } from '../utils/oauth'

/** Used by the client to recover from a 401 without a full page redirect. */
export default defineEventHandler(async (event) => {
  let token
  try {
    token = await refreshSession(event)
  } catch {
    // Not a 401: the member is still signed in and can try again.
    setResponseStatus(event, 503)
    return { error: 'Could not refresh the session' }
  }

  if (!token) {
    setResponseStatus(event, 401)
    return { error: 'Invalid session' }
  }

  return { accessToken: token.accessToken, expires: token.expires }
})
