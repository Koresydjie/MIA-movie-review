<template>
  <main class="auth-layout">
    <section class="auth-layout__panel" aria-label="Login panel">
      <slot>
        <div class="empty-panel">No auth module is loaded for this route.</div>
      </slot>
    </section>
  </main>
</template>

<script>
export default {
  name: 'AuthLayout'
};
</script>
