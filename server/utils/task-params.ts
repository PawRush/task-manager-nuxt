import { z } from 'zod'

export const taskParamsSchema = z.object({
  id: z.coerce.number('Invalid task id').int('Invalid task id').positive('Invalid task id'),
})
