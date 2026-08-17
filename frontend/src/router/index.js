import { createRouter, createWebHistory } from 'vue-router';

import LoginPage from '../pages/LoginPage.vue';
import MovieDetailPage from '../pages/MovieDetailPage.vue';
import MovieListPage from '../pages/MovieListPage.vue';
import { sessionStore } from '../store/session';

const routes = [
  {
    path: '/',
    redirect: '/movies'
  },
  {
    path: '/login',
    name: 'login',
    component: LoginPage,
    meta: {
      title: 'Login | Mia Cinema Review'
    }
  },
  {
    path: '/movies',
    name: 'movies',
    component: MovieListPage,
    meta: {
      title: 'Movies | Mia Cinema Review',
      requiresAuth: true
    }
  },
  {
    path: '/movies/:imdbId',
    name: 'movie-detail',
    component: MovieDetailPage,
    meta: {
      title: 'Movie Detail | Mia Cinema Review',
      requiresAuth: true
    }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  }
});

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !sessionStore.isAuthenticated()) {
    return {
      name: 'login',
      query: {
        reason: 'protected',
        redirect: to.fullPath
      }
    };
  }

  if (to.name === 'login' && sessionStore.isAuthenticated()) {
    return { name: 'movies' };
  }

  return true;
});

router.afterEach((to) => {
  document.title = to.meta.title || 'Mia Cinema Review';
});

export default router;
