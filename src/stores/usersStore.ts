import { defineStore } from 'pinia'
import type { User } from '../types'
import { http } from '../api/http'

type LoginInput = {
  username: string
  phone: string
}

const SESSION_KEY = 'currentUser'

const normalizeUsername = (v: string) => v.trim().toLowerCase()
const normalizePhone = (v: string) => v.trim().toLowerCase().replace(/[^0-9x]/g, '')

const loadUserFromSession = (): User | null => {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

export const useUsersStore = defineStore('users', {
  state: () => ({
    users: [] as User[],
    currentUser: loadUserFromSession() as User | null,

    isLoading: false,
    error: null as string | null,
  }),

  getters: {
    isAuthed: (s) => !!s.currentUser,
  },

  actions: {
    async fetchUsers(force = false) {
      if (!force && this.users.length) return

      this.isLoading = true
      this.error = null
      try {
        const { data } = await http.get<User[]>('/users')
        this.users = data
      } catch (e: any) {
        this.error = e?.message ?? 'Failed to load users'
      } finally {
        this.isLoading = false
      }
    },

    async login(input: LoginInput): Promise<{ ok: true } | { ok: false; message: string }> {
      await this.fetchUsers()

      const uName = normalizeUsername(input.username)
      const uPhone = normalizePhone(input.phone)

      const found = this.users.find(
        (u) =>
          normalizeUsername(u.username) === uName &&
          normalizePhone(u.phone) === uPhone,
      )

      if (!found) return { ok: false, message: 'Login error' }

      this.currentUser = found
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(found))
      return { ok: true }
    },

    logout() {
      this.currentUser = null
      sessionStorage.removeItem(SESSION_KEY)
    },
  },
})
