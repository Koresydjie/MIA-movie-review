<template>
  <AppLayout
    section-label="Movie detail"
    :title="pageTitle"
    :description="pageDescription"
  >
    <template #heading>
      <div class="page-heading">
        <p class="eyebrow">Movie detail</p>
        <template v-if="status === 'loading'">
          <div
            class="heading-skeleton heading-skeleton--title"
            aria-hidden="true"
          ></div>
          <div
            class="heading-skeleton heading-skeleton--description"
            aria-hidden="true"
          ></div>
        </template>
        <template v-else>
          <h1 id="page-title">{{ pageTitle }}</h1>
          <p>{{ pageDescription }}</p>
        </template>
      </div>
    </template>

    <section class="detail-page">
      <RouterLink
        class="back-link"
        to="/movies"
        aria-label="Return to the movie list"
      >
        <ArrowLeft :size="18" aria-hidden="true" />
        <span>Back to movies</span>
      </RouterLink>

      <p
        v-if="status === 'error'"
        class="form-alert form-alert--error"
        role="alert"
      >
        <AlertCircle :size="18" aria-hidden="true" />
        <span>{{ errorMessage }}</span>
      </p>

      <button
        v-if="status === 'error'"
        class="secondary-button"
        type="button"
        aria-label="Retry loading movie detail"
        @click="loadMovie"
      >
        <RefreshCcw :size="18" aria-hidden="true" />
        <span>Try again</span>
      </button>

      <div
        v-if="status === 'loading'"
        class="detail-grid"
        aria-live="polite"
        aria-busy="true"
      >
        <span class="sr-only">Loading movie detail...</span>

        <aside class="poster-frame" aria-hidden="true">
          <div class="poster-card--skeleton"></div>
        </aside>

        <section class="detail-stack" aria-hidden="true">
          <article class="foundation-card poster-card--skeleton">
            <div class="poster-card__skeleton-line"></div>
            <div
              class="poster-card__skeleton-line poster-card__skeleton-line--short"
            ></div>
            <div class="poster-card__skeleton-line"></div>
          </article>

          <article class="foundation-card poster-card--skeleton">
            <div class="poster-card__skeleton-line"></div>
            <div class="poster-card__skeleton-line"></div>
          </article>

          <article class="foundation-card poster-card--skeleton">
            <div
              class="poster-card__skeleton-line poster-card__skeleton-line--short"
            ></div>
            <div class="poster-card__skeleton-line"></div>
            <div
              class="poster-card__skeleton-line poster-card__skeleton-line--short"
            ></div>
          </article>
        </section>
      </div>

      <div v-else-if="status === 'not-found'" class="empty-panel">
        We couldn't find that movie. It may have been removed from OMDb, or the
        link is incorrect.
      </div>

      <div v-else-if="status === 'success'" class="detail-grid">
        <aside class="poster-frame">
          <div aria-hidden="true">
            <img v-if="movie.poster" :src="movie.poster" :alt="''" />
            <Film v-else :size="32" aria-hidden="true" />
          </div>
          <p class="caption">{{ movie.rated }} &middot; {{ movie.runtime }}</p>
        </aside>

        <section class="detail-stack">
          <article class="foundation-card">
            <h2>Metadata</h2>
            <dl class="metadata-list">
              <div>
                <dt>IMDb ID</dt>
                <dd>{{ movie.imdbId }}</dd>
              </div>
              <div>
                <dt>Year</dt>
                <dd>{{ movie.year }}</dd>
              </div>
              <div>
                <dt>Genre</dt>
                <dd>{{ movie.genre }}</dd>
              </div>
              <div>
                <dt>Director</dt>
                <dd>{{ movie.director }}</dd>
              </div>
              <div>
                <dt>Cast</dt>
                <dd>{{ movie.actors }}</dd>
              </div>
            </dl>
          </article>

          <article class="foundation-card">
            <h2>Synopsis</h2>
            <p>{{ movie.plot }}</p>
          </article>

          <article class="foundation-card score-card">
            <h2>Ratings</h2>
            <dl class="metadata-list">
              <div v-for="rating in movie.ratings" :key="rating.source">
                <dt>{{ rating.source }}</dt>
                <dd>{{ rating.value }}</dd>
              </div>
            </dl>

            <form class="score-form" novalidate @submit.prevent="submitScore">
              <fieldset
                class="star-rating"
                :disabled="isScoreLoading"
                :aria-invalid="Boolean(scoreError)"
                aria-describedby="review-score-error"
              >
                <div class="star-rating__header">
                  <legend>Your rating</legend>
                  <p class="star-rating__value">
                    {{ selectedScore ? `${selectedScore}/10` : "0/10" }}
                  </p>
                </div>
                <div class="star-rating__buttons">
                  <button
                    v-for="value in scoreOptions"
                    :key="value"
                    class="star-rating__button"
                    type="button"
                    :class="{
                      'star-rating__button--active': value <= visibleScore,
                    }"
                    :aria-label="`Rate ${value} out of 10`"
                    :aria-pressed="value === selectedScore ? 'true' : 'false'"
                    :disabled="isScoreLoading"
                    @click="selectScore(value)"
                    @mouseenter="hoverScore = value"
                    @mouseleave="hoverScore = null"
                    @focus="hoverScore = value"
                    @blur="hoverScore = null"
                  >
                    <Star :size="22" aria-hidden="true" />
                    <span class="sr-only">{{ value }}</span>
                  </button>
                </div>
              </fieldset>

              <p
                v-if="scoreError"
                id="review-score-error"
                class="field-error"
                role="alert"
              >
                {{ scoreError }}
              </p>

              <button
                v-if="scoreLoadFailed"
                class="secondary-button"
                type="button"
                aria-label="Retry loading your score"
                :disabled="isScoreLoading"
                @click="loadMyScore"
              >
                <RefreshCcw :size="16" aria-hidden="true" />
                <span>{{ isScoreLoading ? "Retrying..." : "Retry" }}</span>
              </button>

              <p
                v-if="scoreSaved"
                class="form-alert form-alert--success"
                role="status"
              >
                <CheckCircle2 :size="18" aria-hidden="true" />
                <span>Score saved: {{ reviewScore }}/10.</span>
              </p>

              <button
                class="primary-button"
                type="submit"
                :disabled="isSavingScore || isScoreLoading"
              >
                <Star :size="18" aria-hidden="true" />
                <span>{{ isSavingScore ? "Saving..." : "Save score" }}</span>
              </button>
            </form>
          </article>
        </section>
      </div>
    </section>
  </AppLayout>
</template>

<script>
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Film,
  RefreshCcw,
  Star,
} from "lucide-vue-next";
import AppLayout from "../layouts/AppLayout.vue";
import { getMovieDetail } from "../services/movies.service";
import {
  getMyReviewScore,
  saveMyReviewScore,
} from "../services/reviews.service";

const NETWORK_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again in a moment.";
const SCORE_LOAD_ERROR_MESSAGE =
  "Your saved score could not be loaded right now.";
const SCORE_SAVE_ERROR_MESSAGE = "Your score could not be saved. Try again.";
const SCORE_RANGE_ERROR_MESSAGE = "Choose a star rating from 1 to 10.";

export default {
  name: "MovieDetailPage",
  components: {
    AlertCircle,
    AppLayout,
    ArrowLeft,
    CheckCircle2,
    Film,
    RefreshCcw,
    Star,
  },
  data() {
    return {
      movie: null,
      status: "loading",
      errorMessage: "",
      reviewScore: null,
      selectedScore: null,
      hoverScore: null,
      isScoreLoading: false,
      isSavingScore: false,
      scoreError: "",
      scoreSaved: false,
      scoreLoadFailed: false,
    };
  },
  computed: {
    imdbId() {
      return this.$route.params.imdbId;
    },
    scoreOptions() {
      return Array.from({ length: 10 }, (_, index) => index + 1);
    },
    visibleScore() {
      return this.hoverScore ?? this.selectedScore ?? 0;
    },
    pageTitle() {
      return this.status === "success" ? this.movie.title : "Movie detail";
    },
    pageDescription() {
      if (this.status === "success") {
        return `${this.movie.year} · ${this.movie.genre}`;
      }

      return "Movie metadata, ratings, and personal scoring.";
    },
  },
  watch: {
    imdbId: {
      immediate: true,
      handler() {
        this.loadMovie();
      },
    },
  },
  methods: {
    async loadMovie() {
      this.status = "loading";
      this.errorMessage = "";
      this.reviewScore = null;
      this.selectedScore = null;
      this.hoverScore = null;
      this.scoreError = "";
      this.scoreSaved = false;
      this.scoreLoadFailed = false;

      try {
        const response = await getMovieDetail(this.imdbId);
        this.movie = response.data.movie;
        this.status = "success";
        this.loadMyScore();
      } catch (error) {
        if (error.response?.status === 404) {
          this.status = "not-found";
          return;
        }

        console.error("Movie detail request failed:", error);
        this.status = "error";
        this.errorMessage = NETWORK_ERROR_MESSAGE;
      }
    },

    async loadMyScore() {
      this.isScoreLoading = true;
      this.scoreError = "";
      this.scoreLoadFailed = false;

      try {
        const response = await getMyReviewScore(this.imdbId);
        this.reviewScore = response.data.score;
        this.selectedScore = this.reviewScore ?? null;
      } catch (error) {
        this.scoreError = SCORE_LOAD_ERROR_MESSAGE;
        this.scoreLoadFailed = true;
      } finally {
        this.isScoreLoading = false;
      }
    },

    selectScore(score) {
      this.selectedScore = score;
      this.scoreError = "";
      this.scoreSaved = false;
      this.scoreLoadFailed = false;
    },

    async submitScore() {
      const score = Number(this.selectedScore);

      if (!Number.isInteger(score) || score < 1 || score > 10) {
        this.scoreError = SCORE_RANGE_ERROR_MESSAGE;
        this.scoreSaved = false;
        this.scoreLoadFailed = false;
        return;
      }

      this.isSavingScore = true;
      this.scoreError = "";
      this.scoreSaved = false;
      this.scoreLoadFailed = false;

      try {
        const response = await saveMyReviewScore(this.imdbId, score);
        this.reviewScore = response.data.score;
        this.selectedScore = this.reviewScore;
        this.scoreSaved = true;
      } catch (error) {
        this.scoreError = SCORE_SAVE_ERROR_MESSAGE;
      } finally {
        this.isSavingScore = false;
      }
    },
  },
};
</script>
