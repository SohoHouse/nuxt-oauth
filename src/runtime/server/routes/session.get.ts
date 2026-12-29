import { defineEventHandler, setResponseStatus } from 'nuxt/server'
import { getOAuthSession, isExpired, refreshSession } from '../utils/oauth'

export default defineEventHandler(async (event) => {
  const session = await getOAuthSession(event)

  if (!session.data.accessToken) return { authenticated: false }

  if (isExpired(session.data.expires)) {
    try {
      const refreshed = await refreshSession(event)
      if (!refreshed) return { authenticated: false }
      return {
        authenticated: true,
        accessToken: refreshed.accessToken,
        expires: refreshed.expires,
        user: refreshed.user,
      }
    } catch {
      // The current token may still be good; past that, ask to try again.
      if (!session.data.expires || session.data.expires <= Date.now()) {
        setResponseStatus(event, 503)
        return { authenticated: false }
      }
    }
  }

  return {
    authenticated: true,
    accessToken: session.data.accessToken,
    expires: session.data.expires,
    user: session.data.user ?? null,
  }
})
