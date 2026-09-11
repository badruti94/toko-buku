import z from 'zod/v3';

export const createCategorySchema = z.object({
  name: z.string().min(4),
});

export const updateCategorySchema = createCategorySchema.partial();
