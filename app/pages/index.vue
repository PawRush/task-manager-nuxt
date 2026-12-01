<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { user, clear } = useUserSession()

// On the server this calls the API route with the visitor's cookies, so the
// rendered HTML already contains the tasks.
const { data: tasks, refresh } = await useFetch('/api/tasks', { default: () => [] })

const title = ref('')

async function addTask() {
  if (!title.value) return
  await $fetch('/api/tasks', { method: 'POST', body: { title: title.value } })
  title.value = ''
  await refresh()
}

async function setCompleted(id: number, completed: boolean) {
  await $fetch(`/api/tasks/${id}`, { method: 'PATCH', body: { completed } })
  await refresh()
}

async function deleteTask(id: number) {
  await $fetch(`/api/tasks/${id}`, { method: 'DELETE' })
  await refresh()
}

async function signOut() {
  await clear()
  await navigateTo('/sign-in')
}
</script>

<template>
  <header class="header">
    <h1>Tasks</h1>
    <div class="muted">
      {{ user?.email }}
      <button type="button" class="link" @click="signOut">Sign out</button>
    </div>
  </header>

  <form class="card row" @submit.prevent="addTask">
    <input v-model.trim="title" name="title" placeholder="What needs doing?" maxlength="200" required>
    <button type="submit">Add</button>
  </form>

  <ul v-if="tasks.length" class="tasks">
    <li v-for="task in tasks" :key="task.id" class="card row">
      <label class="task" :class="{ done: task.completed }">
        <input type="checkbox" :checked="task.completed" @change="setCompleted(task.id, !task.completed)">
        {{ task.title }}
      </label>
      <button type="button" class="link" :aria-label="`Delete ${task.title}`" @click="deleteTask(task.id)">
        Delete
      </button>
    </li>
  </ul>
  <p v-else class="muted">No tasks yet.</p>
</template>
