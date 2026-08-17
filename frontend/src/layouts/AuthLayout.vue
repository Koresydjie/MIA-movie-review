<template>
  <main class="auth-layout">
    <section class="auth-layout__story" aria-labelledby="auth-layout-title">
      <div class="auth-layout__copy">
        <p class="eyebrow">{{ eyebrow }}</p>
        <h1 id="auth-layout-title">{{ title }}</h1>
        <p>{{ description }}</p>
      </div>
      <p class="auth-layout__note">Built for the movie review application review flow.</p>
    </section>

    <section class="auth-layout__panel" aria-label="Login foundation panel">
      <slot>
        <div class="empty-panel">No auth module is loaded for this route.</div>
      </slot>
    </section>
  </main>
</template>

<script>
export default {
  name: 'AuthLayout',
  props: {
    eyebrow: {
      type: String,
      default: 'Phase 1 foundation'
    },
    title: {
      type: String,
      default: 'Welcome back to the screening room'
    },
    description: {
      type: String,
      default:
        'Authentication lands in Phase 2. This page establishes the shell, hierarchy, and spacing for the future sign-in flow.'
    }
  }
};
</script>
