import { db, schema } from '@nuxthub/db'
import { asc, eq } from 'drizzle-orm'

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)

  return db.select().from(schema.tasks).where(eq(schema.tasks.userId, user.id)).orderBy(asc(schema.tasks.id))
})
