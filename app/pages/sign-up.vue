<script setup lang="ts">
definePageMeta({ middleware: 'guest' })
</script>

<template>
  <AuthForm
    title="Sign up"
    endpoint="/api/auth/sign-up"
    submit-label="Create account"
    password-autocomplete="new-password"
  >
    Already have an account? <NuxtLink to="/sign-in">Sign in</NuxtLink>
  </AuthForm>
</template>
