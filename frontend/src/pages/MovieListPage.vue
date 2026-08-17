<template>
  <AppLayout
    section-label="Browsing"
    title="Movie List"
    description="Search the OMDb catalog to find a title, then open it for full detail and your own score."
  >
    <section class="movie-list">
      <form
        class="search-shell"
        aria-label="Movie search"
        @submit.prevent="searchNow"
      >
        <label class="field">
          <span>Search the catalog</span>
          <input
            v-model.trim="searchTerm"
            type="search"
            placeholder='Try "batman", "dune", or a director&apos;s name'
            autocomplete="off"
            @input="scheduleSearch"
          />
        </label>
        <button class="primary-button" type="submit" :disabled="!searchTerm">
          <Search :size="18" aria-hidden="true" />
          <span>{{ isLoading ? "Searching..." : "Search" }}</span>
        </button>
      </form>

      <p
        v-if="status === 'error'"
        class="form-alert form-alert--error"
        role="alert"
      >
        <AlertCircle :size="18" aria-hidden="true" />
        <span>{{ errorMessage }}</span>
      </p>

      <div v-if="status === 'idle'" class="empty-panel">
        Search for a movie title to start browsing the catalog.
      </div>

      <div v-else-if="status === 'empty'" class="empty-panel">
        No movies matched "{{ submittedQuery }}". Try a different title or check
        the spelling.
      </div>

      <section
        v-else-if="status === 'loading' || status === 'success'"
        class="poster-grid"
        aria-label="Movie search results"
        :aria-busy="isLoading"
      >
        <template v-if="isLoading">
          <article
            v-for="n in 6"
            :key="`skeleton-${n}`"
            class="poster-card poster-card--skeleton"
          >
            <div class="poster-card__frame" aria-hidden="true"></div>
            <div class="poster-card__skeleton-line"></div>
            <div
              class="poster-card__skeleton-line poster-card__skeleton-line--short"
            ></div>
          </article>
        </template>

        <template v-else>
          <RouterLink
            v-for="movie in movies"
            :key="movie.imdbId"
            class="poster-card"
            :to="`/movies/${movie.imdbId}`"
            :aria-label="`Open detail for ${movie.title}`"
          >
            <div class="poster-card__frame" aria-hidden="true">
              <img
                v-if="movie.poster"
                :src="movie.poster"
                :alt="''"
                loading="lazy"
              />
              <Film v-else :size="28" aria-hidden="true" />
            </div>
            <h2>{{ movie.title }}</h2>
            <p>{{ movie.year }}</p>
          </RouterLink>
        </template>
      </section>

      <div v-if="status === 'success' && totalPages > 1" class="pagination">
        <button
          class="secondary-button"
          type="button"
          :disabled="page <= 1 || isLoading"
          @click="goToPage(page - 1)"
        >
          <ChevronLeft :size="18" aria-hidden="true" />
          Previous
        </button>
        <span class="caption">Page {{ page }} of {{ totalPages }}</span>
        <button
          class="secondary-button"
          type="button"
          :disabled="page >= totalPages || isLoading"
          @click="goToPage(page + 1)"
        >
          Next
          <ChevronRight :size="18" aria-hidden="true" />
        </button>
      </div>
    </section>
  </AppLayout>
</template>

<script>
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Film,
  Search,
} from "lucide-vue-next";
import AppLayout from "../layouts/AppLayout.vue";
import { searchMovies } from "../services/movies.service";

const SEARCH_DEBOUNCE_MS = 400;
const DEFAULT_BROWSE_QUERY = "movie";
const SEARCH_RESULTS_PAGE_SIZE = 12;
const NETWORK_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again in a moment.";

export default {
  name: "MovieListPage",
  components: {
    AlertCircle,
    AppLayout,
    ChevronLeft,
    ChevronRight,
    Film,
    Search,
  },
  data() {
    return {
      searchTerm: "",
      submittedQuery: "",
      movies: [],
      totalResults: 0,
      page: 1,
      status: "idle",
      errorMessage: "",
      debounceTimer: null,
      requestToken: 0,
    };
  },
  computed: {
    isLoading() {
      return this.status === "loading";
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.totalResults / SEARCH_RESULTS_PAGE_SIZE));
    },
  },
  mounted() {
    this.runSearch("", 1);
  },
  beforeUnmount() {
    clearTimeout(this.debounceTimer);
  },
  methods: {
    scheduleSearch() {
      clearTimeout(this.debounceTimer);

      if (!this.searchTerm) {
        this.runSearch("", 1);
        return;
      }

      this.debounceTimer = setTimeout(() => {
        this.searchNow();
      }, SEARCH_DEBOUNCE_MS);
    },

    searchNow() {
      this.runSearch(this.searchTerm, 1);
    },

    goToPage(nextPage) {
      if (nextPage < 1 || nextPage > this.totalPages) {
        return;
      }

      this.runSearch(this.submittedQuery, nextPage);
    },

    async runSearch(query, page) {
      clearTimeout(this.debounceTimer);
      const token = ++this.requestToken;
      this.status = "loading";
      this.errorMessage = "";
      const effectiveQuery = query || DEFAULT_BROWSE_QUERY;

      try {
        const response = await searchMovies({ search: effectiveQuery, page });

        if (token !== this.requestToken) {
          return;
        }

        this.submittedQuery = query;
        this.movies = sortMoviesNewestFirst(response.data.results);
        this.totalResults = response.data.totalResults;
        this.page = response.data.page;
        this.status = this.movies.length > 0 || !query ? "success" : "empty";
      } catch (error) {
        if (token !== this.requestToken) {
          return;
        }

        this.movies = [];
        this.status = "error";
        this.errorMessage = NETWORK_ERROR_MESSAGE;
      }
    },
  },
};

function sortMoviesNewestFirst(movies) {
  return [...movies].sort((left, right) => {
    const yearDifference =
      parseMovieYear(right.year) - parseMovieYear(left.year);

    if (yearDifference !== 0) {
      return yearDifference;
    }

    return left.title.localeCompare(right.title);
  });
}

function parseMovieYear(yearLabel) {
  const matchedYear = String(yearLabel).match(/\d{4}/);

  return matchedYear ? Number(matchedYear[0]) : 0;
}
</script>
