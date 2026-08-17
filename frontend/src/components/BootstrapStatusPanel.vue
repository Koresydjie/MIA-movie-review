<template>
  <section class="status-panel" :class="statusClass" aria-live="polite" aria-atomic="true">
    <div class="status-panel__top">
      <h2>{{ resolvedHeading }}</h2>
      <span class="status-pill">
        <component :is="statusIcon" :size="18" aria-hidden="true" />
        {{ statusLabel }}
      </span>
    </div>

    <p>{{ statusMessage }}</p>

    <button
      v-if="isError"
      class="secondary-button"
      type="button"
      :disabled="isLoading"
      aria-label="Check backend service again"
      @click="loadStatus"
    >
      <RefreshCcw :size="18" aria-hidden="true" />
      {{ isLoading ? 'Checking again...' : 'Check again' }}
    </button>
  </section>
</template>

<script>
import { AlertCircle, CheckCircle2, Clock3, RefreshCcw } from 'lucide-vue-next';

import { checkHealth } from '../services/health.service';

export default {
  name: 'BootstrapStatusPanel',
  components: {
    AlertCircle,
    CheckCircle2,
    Clock3,
    RefreshCcw
  },
  props: {
    heading: {
      type: String,
      required: true
    },
    serviceName: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      status: this.heading && this.serviceName ? 'loading' : 'error'
    };
  },
  computed: {
    hasRequiredContext() {
      return Boolean(this.heading && this.serviceName);
    },
    isLoading() {
      return this.status === 'loading';
    },
    isError() {
      return this.status === 'error';
    },
    resolvedHeading() {
      return this.heading || 'Service status';
    },
    statusClass() {
      return `status-panel--${this.status}`;
    },
    statusIcon() {
      if (this.status === 'success') {
        return 'CheckCircle2';
      }

      if (this.status === 'error') {
        return 'AlertCircle';
      }

      return 'Clock3';
    },
    statusLabel() {
      const labels = {
        pending: 'Pending',
        loading: 'Checking',
        success: 'Connected',
        error: 'Unavailable'
      };

      return labels[this.status];
    },
    statusMessage() {
      if (!this.hasRequiredContext) {
        return 'Service status is unavailable because the panel is missing required context.';
      }

      if (this.status === 'loading') {
        return 'Checking backend availability...';
      }

      if (this.status === 'success') {
        return 'The backend service is responding and ready for later feature work.';
      }

      if (this.status === 'error') {
        return "We couldn't reach the backend service. Start the backend container, verify the API URL, and try again.";
      }

      return 'Backend status will appear here as soon as the page loads.';
    }
  },
  mounted() {
    if (this.hasRequiredContext) {
      this.requestStatus();
    }
  },
  methods: {
    async loadStatus() {
      if (this.isLoading || !this.hasRequiredContext) {
        return;
      }

      this.status = 'loading';
      await this.requestStatus();
    },

    async requestStatus() {
      try {
        await checkHealth();
        this.status = 'success';
      } catch (_error) {
        this.status = 'error';
      }
    }
  }
};
</script>
