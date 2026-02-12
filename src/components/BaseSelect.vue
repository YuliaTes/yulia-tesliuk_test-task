<script setup lang="ts">
type Option = { label: string; value: string | number }

type Props = {
  label: string
  modelValue: string | number
  options: Option[]
}

defineProps<Props>()
const emit = defineEmits<{ (e: 'update:modelValue', v: string): void }>()
</script>

<template>
  <label class="block">
    <span class="mb-1 block text-sm font-medium text-black/80">{{ label }}</span>
    <select
        :value="String(modelValue)"
        @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
        class="w-full rounded-lg border border-black/15 px-3 py-2 outline-none transition focus:ring-2
        focus:ring-black/20 bg-white"
    >
      <option v-for="o in options" :key="String(o.value)" :value="String(o.value)">
        {{ o.label }}
      </option>
    </select>
  </label>
</template>
