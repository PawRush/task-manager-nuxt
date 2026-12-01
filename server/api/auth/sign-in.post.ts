import { db, schema } from '@nuxthub/db'
import { eq } from 'drizzle-orm'
import { z } from 'zod'

const bodySchema = z.object({
  email: z.email('Enter a valid email address').max(254).toLowerCase(),
  password: z.string('Enter your password').min(1, 'Enter your password').max(128, 'Invalid email or password'),
})

export default defineEventHandler(async (event) => {
  const { email, password } = await readBodyAs(event, bodySchema)

  const retryAfter = signInRetryAfter(email)
  if (retryAfter > 0) {
    setResponseHeader(event, 'Retry-After', retryAfter)
    throw createError({
      status: 429,
      statusText: 'Too Many Requests',
      message: 'Too many failed sign-in attempts. Try again in a few minutes.',
    })
  }

  const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1)
  if (!user || !(await verifyPassword(user.passwordHash, password))) {
    recordFailedSignIn(email)
    throw createError({ status: 401, statusText: 'Unauthorized', message: 'Invalid email or password' })
  }

  clearFailedSignIns(email)
  const sessionUser = { id: user.id, email: user.email }
  await replaceUserSession(event, { user: sessionUser })
  return { user: sessionUser }
})
