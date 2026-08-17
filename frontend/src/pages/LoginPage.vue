<template>
  <AuthLayout
    eyebrow="Account access"
    title="Welcome back to the screening room"
    description="Sign in with the development account to review the protected movie catalog surfaces."
  >
    <div class="login-panel">
      <form class="foundation-card login-form" novalidate @submit.prevent="submitLogin">
        <div class="login-form__intro">
          <p class="eyebrow">Secure sign in</p>
          <h2>Continue to movies</h2>
          <p>Authentication is required before the movie list and detail previews open.</p>
        </div>

        <p v-if="noticeMessage" class="form-alert form-alert--info" role="status">
          {{ noticeMessage }}
        </p>

        <p v-if="formError" class="form-alert form-alert--error" role="alert">
          <AlertCircle :size="18" aria-hidden="true" />
          <span>{{ formError }}</span>
        </p>

        <label class="field" for="login-email">
          <span>Email address</span>
          <input
            id="login-email"
            v-model.trim="form.email"
            name="email"
            type="email"
            autocomplete="email"
            :aria-invalid="Boolean(fieldErrors.email)"
            aria-describedby="login-email-error"
          />
          <span v-if="fieldErrors.email" id="login-email-error" class="field-error">
            {{ fieldErrors.email }}
          </span>
        </label>

        <label class="field" for="login-password">
          <span>Password</span>
          <input
            id="login-password"
            v-model="form.password"
            name="password"
            type="password"
            autocomplete="current-password"
            :aria-invalid="Boolean(fieldErrors.password)"
            aria-describedby="login-password-error"
          />
          <span v-if="fieldErrors.password" id="login-password-error" class="field-error">
            {{ fieldErrors.password }}
          </span>
        </label>

        <button class="primary-button" type="submit" :disabled="isSubmitting">
          <LogIn :size="18" aria-hidden="true" />
          <span>{{ isSubmitting ? 'Signing in...' : 'Sign in' }}</span>
        </button>
      </form>

      <BootstrapStatusPanel heading="Backend connection" service-name="movie-review-backend" />
    </div>
  </AuthLayout>
</template>

<script>
import { AlertCircle, LogIn } from 'lucide-vue-next';
import BootstrapStatusPanel from '../components/BootstrapStatusPanel.vue';
import AuthLayout from '../layouts/AuthLayout.vue';
import { login } from '../services/auth.service';

const INVALID_CREDENTIALS_MESSAGE =
  'Email or password is incorrect. Check the development credentials and try again.';
const NETWORK_ERROR_MESSAGE =
  'Login is unavailable right now. Confirm the backend is running, then try again.';

export default {
  name: 'LoginPage',
  components: {
    AlertCircle,
    AuthLayout,
    BootstrapStatusPanel,
    LogIn
  },
  data() {
    return {
      form: {
        email: '',
        password: ''
      },
      fieldErrors: {},
      formError: '',
      isSubmitting: false
    };
  },
  computed: {
    noticeMessage() {
      if (this.$route.query.reason === 'session-expired') {
        return 'Your session expired. Log in again to continue.';
      }

      if (this.$route.query.reason === 'protected') {
        return 'Log in to continue to that page.';
      }

      return '';
    }
  },
  methods: {
    validateForm() {
      const errors = {};

      if (!this.form.email) {
        errors.email = 'Enter your email address.';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
        errors.email = 'Enter a valid email address.';
      }

      if (!this.form.password) {
        errors.password = 'Enter your password.';
      }

      this.fieldErrors = errors;
      return Object.keys(errors).length === 0;
    },

    getRedirectPath() {
      const redirect = this.$route.query.redirect;

      if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
        return redirect;
      }

      return '/movies';
    },

    async submitLogin() {
      this.formError = '';

      if (!this.validateForm()) {
        return;
      }

      this.isSubmitting = true;

      try {
        await login({
          email: this.form.email,
          password: this.form.password
        });

        await this.$router.push(this.getRedirectPath());
      } catch (error) {
        if (error.response?.status === 401) {
          this.formError = INVALID_CREDENTIALS_MESSAGE;
        } else if (error.response?.status === 400) {
          this.formError = 'Enter a valid email and password.';
        } else {
          this.formError = NETWORK_ERROR_MESSAGE;
        }
      } finally {
        this.isSubmitting = false;
      }
    }
  }
};
</script>
