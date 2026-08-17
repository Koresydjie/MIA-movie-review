import { prisma } from '../../lib/prisma';

export type ReviewsService = {
  getMyScore(userId: string, imdbId: string): Promise<number | null>;
  upsertScore(userId: string, imdbId: string, score: number): Promise<number>;
};

export function createReviewsService(): ReviewsService {
  return {
    async getMyScore(userId, imdbId) {
      const review = await prisma.movieReview.findUnique({
        where: { userId_imdbId: { userId, imdbId } },
        select: { score: true }
      });

      return review?.score ?? null;
    },
    async upsertScore(userId, imdbId, score) {
      const review = await prisma.movieReview.upsert({
        where: { userId_imdbId: { userId, imdbId } },
        create: { userId, imdbId, score },
        update: { score },
        select: { score: true }
      });

      return review.score;
    }
  };
}
