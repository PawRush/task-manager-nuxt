import { db, schema } from '@nuxthub/db'
import { z } from 'zod'

const bodySchema = z.object({
  email: z.email('Enter a valid email address').max(254).toLowerCase(),
  password: z.string('Enter a password')
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
})

export default defineEventHandler(async (event) => {
  const { email, password } = await readBodyAs(event, bodySchema)

  const [user] = await db
    .insert(schema.users)
    .values({ email, passwordHash: await hashPassword(password), createdAt: new Date() })
    .onConflictDoNothing({ target: schema.users.email })
    .returning({ id: schema.users.id, email: schema.users.email })

  if (!user) {
    throw createError({ status: 409, statusText: 'Conflict', message: 'An account with this email already exists' })
  }

  await replaceUserSession(event, { user })
  setResponseStatus(event, 201)
  return { user }
})
