<template>
  <main class="app-layout">
    <header class="app-layout__bar">
      <RouterLink class="brand-link" to="/movies">Mia Cinema Review</RouterLink>
      <button class="logout-button" type="button" @click="handleLogout">
        Sign out
      </button>
    </header>

    <section class="app-layout__content" aria-labelledby="page-title">
      <slot name="heading">
        <div class="page-heading">
          <p class="eyebrow">{{ sectionLabel }}</p>
          <h1 id="page-title">{{ title }}</h1>
          <p>{{ description }}</p>
        </div>
      </slot>

      <slot>
        <div class="empty-panel">No page module is loaded for this route.</div>
      </slot>
    </section>
  </main>
</template>

<script>
import { logout } from "../services/auth.service";

export default {
  name: "AppLayout",
  props: {
    sectionLabel: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
  },
  methods: {
    handleLogout() {
      logout();
      this.$router.push("/login");
    },
  },
};
</script>
