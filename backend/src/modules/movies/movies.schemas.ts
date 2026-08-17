import { z } from 'zod';

export const movieSearchQuerySchema = z.object({
  search: z.string().trim().min(1, 'search is required.').max(100),
  page: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value === undefined || value === '' ? 1 : Number(value)))
    .pipe(z.number().int().min(1).max(100))
});

export const imdbIdParamSchema = z.object({
  imdbId: z
    .string()
    .trim()
    .regex(/^tt\d{6,8}$/, 'imdbId must be a valid IMDb identifier.')
});
