<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { refDebounced } from '@vueuse/core'
import { useUsersStore } from '../stores/usersStore'
import { useTodosStore } from '../stores/todosStore'
import type { StatusFilter } from '../types'

import BaseInput from '../components/BaseInput.vue'
import BaseSelect from '../components/BaseSelect.vue'
import TodoItem from '../components/TodoItem.vue'

const router = useRouter()
const users = useUsersStore()
const todos = useTodosStore()

const statusOptions = [
  { label: 'All', value: 'all' },
  { label: 'Completed', value: 'completed' },
  { label: 'Uncompleted', value: 'uncompleted' },
  { label: 'Favorites', value: 'favorites' },
] as const

const userOptions = computed(() => [
  { label: 'All Users', value: 'all' },
  ...todos.userIdOptions.map((id) => ({ label: String(id), value: id })),
])

const queryInput = ref(todos.searchQuery)
const debouncedQuery = refDebounced(queryInput, 250)
watch(debouncedQuery, (v) => todos.setSearchQuery(v ?? ''), { immediate: true })

const createForm = reactive({
  userId: String(users.currentUser?.id ?? ''),
  title: '',
})
const createError = ref<string | null>(null)
const isCreating = ref(false)

const onAdd = async () => {
  createError.value = null

  const uid = Number(createForm.userId)
  if (!uid || uid < 1) {
    createError.value = 'User ID must be a positive number'
    return
  }
  if (!createForm.title.trim()) {
    createError.value = 'Title is required'
    return
  }

  isCreating.value = true
  try {
    await todos.addTodo({ userId: uid, title: createForm.title.trim() })
    createForm.title = ''
  } catch (e: any) {
    createError.value = e?.message ?? 'Failed to create todo'
  } finally {
    isCreating.value = false
  }
}

const onLogout = async () => {
  users.logout()
  todos.clearFavorites()
  await router.push('/login')
}

onMounted(() => {
  todos.fetchTodos()
})
</script>

<template>
  <div class="px-4 py-8">
    <div class="mx-auto max-w-5xl space-y-6">
      <!-- Header -->
      <div class="card flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-neutral-200">
        <div v-if="users.currentUser">
          <h1 class="text-xl font-semibold">Todos</h1>
          <p class="mt-1 text-sm text-black/60">
            {{ users.currentUser.name }} • @{{ users.currentUser.username }} • {{ users.currentUser.phone }}
          </p>
          <p class="text-sm text-black/60">{{ users.currentUser.email }}</p>
        </div>

        <div class="flex items-center gap-2">
          <button class="btn btn-ghost" @click="todos.fetchTodos()" :disabled="todos.isLoading">
            Refresh
          </button>
          <button class="btn btn-danger" @click="onLogout">
            Logout
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="card bg-neutral-200">
        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <BaseSelect
              label="Status"
              :model-value="todos.status"
              :options="statusOptions as any"
              @update:modelValue="todos.setStatus($event as StatusFilter)"
          />

          <BaseSelect
              label="User ID"
              :model-value="todos.userId"
              :options="userOptions as any"
              @update:modelValue="todos.setUserId($event === 'all' ? 'all' : Number($event))"
          />

          <BaseInput
              label="Search by title"
              v-model="queryInput"
              placeholder="Type to search..."
          />
        </div>

        <div class="mt-4 text-sm text-black/60">
          Showing: <span class="font-medium text-black">{{ todos.filteredTodos.length }}</span>
        </div>
      </div>

      <!-- Create -->
      <div class="card bg-neutral-200">
        <h2 class="text-lg font-semibold">Create todo</h2>

        <div class="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <BaseInput
              label="User ID"
              v-model="createForm.userId"
              inputMode="numeric"
              placeholder="1"
          />
          <div class="md:col-span-2">
            <BaseInput
                label="Title"
                v-model="createForm.title"
                placeholder="Text"
            />
          </div>
        </div>

        <div class="mt-3 flex items-center justify-between gap-3">
          <p v-if="createError" class="text-sm text-red-600">{{ createError }}</p>
          <div class="ml-auto">
            <button class="btn btn-success" @click="onAdd" :disabled="isCreating">
              {{ isCreating ? 'Adding...' : 'Add' }}
            </button>
          </div>
        </div>
      </div>

      <!-- List -->
      <div class="space-y-3">
        <div v-if="todos.error" class="card border-red-200 bg-red-50 text-red-700">
          {{ todos.error }}
        </div>

        <div v-if="todos.isLoading" class="card">Loading...</div>

        <ul v-else class="space-y-3">
          <TodoItem
              v-for="todo in todos.filteredTodos"
              :key="todo.id"
              :todo="todo"
              :favorite="todos.isFavorite(todo.id)"
              @toggle-favorite="todos.toggleFavorite"
          />
        </ul>
      </div>
    </div>
  </div>
</template>
