<template>
  <AuthLayout>
    <form
      class="foundation-card login-form"
      novalidate
      @submit.prevent="submitLogin"
    >
      <div class="login-form__intro">
        <p class="eyebrow">MIA Cinema Review</p>
        <h1>Sign in to continue</h1>
      </div>

      <p v-if="reasonMessage" class="form-alert" role="status">
        {{ reasonMessage }}
      </p>

      <p v-if="formError" class="form-alert form-alert--error" role="alert">
        {{ formError }}
      </p>

      <label class="field" for="login-email">
        <span>Email</span>
        <input
          id="login-email"
          v-model.trim="form.email"
          name="email"
          type="email"
          autocomplete="email"
          :aria-invalid="Boolean(fieldErrors.email)"
          aria-describedby="login-email-error"
        />
        <span
          v-if="fieldErrors.email"
          id="login-email-error"
          class="field-error"
        >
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
        <span
          v-if="fieldErrors.password"
          id="login-password-error"
          class="field-error"
        >
          {{ fieldErrors.password }}
        </span>
      </label>

      <button class="primary-button" type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? "Signing in..." : "Sign in" }}
      </button>
    </form>
  </AuthLayout>
</template>

<script>
import AuthLayout from "../layouts/AuthLayout.vue";
import { login } from "../services/auth.service";

const INVALID_CREDENTIALS_MESSAGE =
  "Email or password is incorrect. Check the development credentials and try again.";
const NETWORK_ERROR_MESSAGE =
  "Something went wrong on our end. Please try again in a moment.";

export default {
  name: "LoginPage",
  components: {
    AuthLayout,
  },
  data() {
    return {
      form: {
        email: "",
        password: "",
      },
      fieldErrors: {},
      formError: "",
      isSubmitting: false,
    };
  },
  computed: {
    reasonMessage() {
      const reason = this.$route.query.reason;

      if (reason === "protected") {
        return "Log in to continue to that page.";
      }

      if (reason === "session-expired") {
        return "Your session expired. Log in again to continue.";
      }

      return "";
    },
  },
  methods: {
    validateForm() {
      const errors = {};

      if (!this.form.email) {
        errors.email = "Enter your email address.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) {
        errors.email = "Enter a valid email address.";
      }

      if (!this.form.password) {
        errors.password = "Enter your password.";
      }

      this.fieldErrors = errors;
      return Object.keys(errors).length === 0;
    },

    getRedirectPath() {
      const redirect = this.$route.query.redirect;

      if (
        typeof redirect === "string" &&
        redirect.startsWith("/") &&
        !redirect.startsWith("//")
      ) {
        return redirect;
      }

      return "/movies";
    },

    async submitLogin() {
      this.formError = "";

      if (!this.validateForm()) {
        return;
      }

      this.isSubmitting = true;

      try {
        await login({
          email: this.form.email,
          password: this.form.password,
        });

        await this.$router.push(this.getRedirectPath());
      } catch (error) {
        if (error.response?.status === 401) {
          this.formError = INVALID_CREDENTIALS_MESSAGE;
        } else if (error.response?.status === 400) {
          this.formError = "Enter a valid email and password.";
        } else {
          console.error("Login request failed:", error);
          this.formError = NETWORK_ERROR_MESSAGE;
        }
      } finally {
        this.isSubmitting = false;
      }
    },
  },
};
</script>
