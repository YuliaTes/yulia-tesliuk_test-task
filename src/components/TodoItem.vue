<script setup lang="ts">
import type { Todo } from '../types'

type Props = {
  todo: Todo
  favorite: boolean
}
defineProps<Props>()

const emit = defineEmits<{ (e: 'toggle-favorite', id: number): void }>()
</script>

<template>
  <li class="card flex items-start justify-between gap-3 bg-neutral-200">
    <div class="min-w-0">
      <p class="text-sm text-black/60">
        #{{ todo.id }} • userId: {{ todo.userId }}
        <span class="ml-2 inline-flex rounded-md px-2 py-0.5 text-xs"
              :class="todo.completed ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-800'">
          {{ todo.completed ? 'Completed' : 'Uncompleted' }}
        </span>
      </p>
      <p class="mt-2 break-words font-medium">{{ todo.title }}</p>
    </div>

    <button
        class="btn btn-ghost rounded-lg px-2 py-2"
        @click="emit('toggle-favorite', todo.id)"
        :aria-label="favorite ? 'Remove from favorites' : 'Add to favorites'"
        title="Favorite"
    >
      <span class="text-xl leading-none">{{ favorite ? '★' : '☆' }}</span>
    </button>
  </li>
</template>
