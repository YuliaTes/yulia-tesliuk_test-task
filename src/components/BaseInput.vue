<script setup lang="ts">
type Props = {
  label?: string | null
  modelValue: string
  type?: string
  placeholder?: string
  error?: string | null
  inputMode?: 'text' | 'email' | 'search' | 'tel' | 'url' | 'none' | 'numeric' | 'decimal' | undefined
  autocomplete?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()

const onInput = (e: Event) => {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}
</script>

<template>
  <label class="block">
    <span class="mb-1 block text-sm font-medium text-black/80">{{ label }}</span>
    <input
        :type="type ?? 'text'"
        :value="modelValue"
        :placeholder="placeholder"
        :inputMode="inputMode"
        :autocomplete="autocomplete"
        @input="onInput"
        class="w-full rounded-lg border px-3 py-2 outline-none transition focus:ring-2 focus:ring-black/20 bg-white"
        :class="error ? 'border-red-500' : 'border-black/15'"
    />
    <p v-if="error" class="mt-1 text-sm text-red-600">{{ error }}</p>
  </label>
</template>
