<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUsersStore } from '../stores/usersStore'

import BaseInput from '../components/BaseInput.vue'

const router = useRouter()
const users = useUsersStore()

const form = reactive({
  username: '',
  phone: '',
})

const errors = reactive<{ username: string | null; phone: string | null; common: string | null }>({
  username: null,
  phone: null,
  common: null,
})

const isSubmitting = ref(false)

const isLettersOnly = (v: string) => /^[A-Za-zА-Яа-яІіЇїЄєҐґ]+$/.test(v.trim())

const validate = () => {
  errors.username = null
  errors.phone = null
  errors.common = null

  if (!form.username.trim()) errors.username = 'Username is required'
  else if (!isLettersOnly(form.username)) errors.username = 'Only letters allowed'

  if (!form.phone.trim()) errors.phone = 'Phone number is required'

  return !errors.username && !errors.phone
}

const onSubmit = async () => {
  if (!validate()) return

  isSubmitting.value = true
  try {
    const res = await users.login({ username: form.username, phone: form.phone })
    if (!res.ok) {
      errors.common = res.message
      return
    }
    await router.push('/todos')
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="px-4 py-10">
    <div class="mx-auto max-w-md">
      <div class="card p-0 overflow-hidden">
        <div class="px-[24px] py-4 bg-neutral-300">
          <h1 class="text-xl text-center">Login</h1>
        </div>

        <form class="py-6 px-[24px] space-y-4 bg-neutral-200" @submit.prevent="onSubmit">
          <BaseInput
              v-model="form.username"
              placeholder="Username"
              :error="errors.username"
              autocomplete="username"
          />

          <BaseInput
              v-model="form.phone"
              type="tel"
              inputMode="tel"
              placeholder="Phone number"
              :error="errors.phone"
              autocomplete="tel"
          />

          <p v-if="errors.common" class="text-sm text-red-600">{{ errors.common }}</p>

          <button class="btn btn-success w-full" :disabled="isSubmitting">
            {{ isSubmitting ? 'Loading...' : 'Register' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
