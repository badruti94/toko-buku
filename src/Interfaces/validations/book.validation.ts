import z from 'zod/v3';

export const createBookSchema = z.object({
  title: z.string().min(4),
  description: z.string().min(10),
  price: z.number().nonnegative(),
  page: z.number().nonnegative(),
  year: z.number().nonnegative(),
  cover_url: z.string(),
  file_url: z.string(),
  author_id: z.string().uuid(),
  category_id: z.string().uuid(),
});

export const updateBookSchema = createBookSchema.partial();

const SORT_FIELDS = ['created_at', 'title', 'price'];
const SEARCH_FIELDS = ['title', 'category', 'author'];

export const booksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z
    .string()
    .optional()
    .default('created_at:desc')
    .refine(
      (v) => {
        const [field] = v.split(':');
        return SORT_FIELDS.includes(field);
      },
      `invalid sortFields. sortFields must be ${SORT_FIELDS.join(', ')}`,
    )
    .refine((v) => {
      const [field, dir] = v.split(':');
      if (!field) return false;
      return ['asc', 'desc'].includes((dir ?? '').toLocaleLowerCase());
    }, 'sort must be like "title:asc" or "price:desc"'),
  search: z.string().trim().min(1).optional(),
  searchField: z
    .string()
    .optional()
    .default('title')
    .refine(
      (v) => SEARCH_FIELDS.includes(v),
      `invalid searchFields. searchFields must be ${SEARCH_FIELDS.join(', ')}`,
    ),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  category_id: z.coerce.string().uuid().optional(),
});
