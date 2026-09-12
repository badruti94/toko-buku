import z from 'zod/v3';

export const createWishlistSchema = z.object({
  book_id: z.string().uuid(),
});
