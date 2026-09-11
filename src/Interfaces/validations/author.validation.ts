import z from 'zod/v3';

export const createAuthorSchema = z.object({
  name: z.string().min(4),
});

export const updateAuthorSchema = createAuthorSchema.partial();
