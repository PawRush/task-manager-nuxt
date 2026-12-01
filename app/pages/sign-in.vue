<script setup lang="ts">
definePageMeta({ middleware: 'guest' })
</script>

<template>
  <AuthForm
    title="Sign in"
    endpoint="/api/auth/sign-in"
    submit-label="Sign in"
    password-autocomplete="current-password"
  >
    No account yet? <NuxtLink to="/sign-up">Sign up</NuxtLink>
  </AuthForm>
</template>
