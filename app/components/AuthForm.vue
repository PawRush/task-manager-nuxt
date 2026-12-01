<script setup lang="ts">
const props = defineProps<{
  title: string
  endpoint: '/api/auth/sign-in' | '/api/auth/sign-up'
  submitLabel: string
  passwordAutocomplete: 'current-password' | 'new-password'
}>()

const { fetch: refreshSession } = useUserSession()

const credentials = reactive({ email: '', password: '' })
const error = ref('')
const pending = ref(false)

async function submit() {
  error.value = ''
  pending.value = true
  try {
    await $fetch(props.endpoint, { method: 'POST', body: credentials })
    await refreshSession()
    await navigateTo('/')
  }
  catch (err) {
    const message = (err as { data?: { message?: string } }).data?.message
    error.value = message ?? 'Something went wrong. Please try again.'
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <h1>{{ title }}</h1>
  <form class="card stack" @submit.prevent="submit">
    <label>
      Email
      <input v-model="credentials.email" type="email" name="email" autocomplete="email" required>
    </label>
    <label>
      Password
      <input
        v-model="credentials.password"
        type="password"
        name="password"
        :autocomplete="passwordAutocomplete"
        :minlength="passwordAutocomplete === 'new-password' ? 8 : undefined"
        required
      >
    </label>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <button type="submit" :disabled="pending">{{ submitLabel }}</button>
  </form>
  <p class="muted">
    <slot />
  </p>
</template>
