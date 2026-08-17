import { z } from 'zod';

import { imdbIdParamSchema } from '../movies/movies.schemas';

export { imdbIdParamSchema };

export const reviewScoreBodySchema = z.object({
  score: z.number().int().min(1).max(10)
});
