import { db, schema } from '@nuxthub/db'
import { z } from 'zod'

const bodySchema = z.object({
  title: z.string('Enter a title').trim()
    .min(1, 'Enter a title')
    .max(200, 'Title must be at most 200 characters'),
})

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event)
  const { title } = await readBodyAs(event, bodySchema)

  const [task] = await db
    .insert(schema.tasks)
    .values({ userId: user.id, title, createdAt: new Date() })
    .returning()

  setResponseStatus(event, 201)
  return task
})
