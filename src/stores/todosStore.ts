import { defineStore } from 'pinia'
import type { StatusFilter, Todo } from '../types'
import { http } from '../api/http'

const FAV_KEY = 'favoriteTodoIds'

const loadFavorites = (): number[] => {
  try {
    const raw = localStorage.getItem(FAV_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'number') : []
  } catch {
    return []
  }
}

const saveFavorites = (ids: number[]) => {
  localStorage.setItem(FAV_KEY, JSON.stringify(ids))
}

export const useTodosStore = defineStore('todos', {
  state: () => ({
    todos: [] as Todo[],

    isLoading: false,
    error: null as string | null,

    // filters
    status: 'all' as StatusFilter,
    userId: 'all' as number | 'all',
    searchQuery: '',

    // favorites
    favoriteIds: loadFavorites() as number[],

    nextLocalId: 1,
  }),

  getters: {
    userIdOptions: (s) => {
      const ids = new Set<number>()
      for (const t of s.todos) ids.add(t.userId)
      return [...ids].sort((a, b) => a - b)
    },

    isFavorite: (s) => (id: number) => s.favoriteIds.includes(id),

    filteredTodos: (s) => {
      let list = s.todos

      if (s.status === 'completed') list = list.filter((t) => t.completed)
      if (s.status === 'uncompleted') list = list.filter((t) => !t.completed)
      if (s.status === 'favorites') list = list.filter((t) => s.favoriteIds.includes(t.id))

      if (s.userId !== 'all') list = list.filter((t) => t.userId === s.userId)

      const q = s.searchQuery.trim().toLowerCase()
      if (q) list = list.filter((t) => t.title.toLowerCase().includes(q))

      return list
    },
  },

  actions: {
    async fetchTodos() {
      this.isLoading = true
      this.error = null
      try {
        const { data } = await http.get<Todo[]>('/todos')
        this.todos = data

        const maxId = this.todos.reduce((m, t) => Math.max(m, t.id), 0)
        this.nextLocalId = maxId + 1
      } catch (e: any) {
        this.error = e?.message ?? 'Failed to load todos'
      } finally {
        this.isLoading = false
      }
    },

    setStatus(v: StatusFilter) {
      this.status = v
    },

    setUserId(v: number | 'all') {
      this.userId = v
    },

    setSearchQuery(v: string) {
      this.searchQuery = v
    },

    toggleFavorite(id: number) {
      const set = new Set(this.favoriteIds)
      set.has(id) ? set.delete(id) : set.add(id)
      this.favoriteIds = [...set]
      saveFavorites(this.favoriteIds)
    },

    clearFavorites() {
      this.favoriteIds = []
      localStorage.removeItem(FAV_KEY)
    },

    async addTodo(input: { userId: number; title: string }) {
      const payload = { userId: input.userId, title: input.title, completed: false }

      await http.post('/todos', payload)

      if (this.nextLocalId <= 1) {
        const maxId = this.todos.reduce((m, t) => Math.max(m, t.id), 0)
        this.nextLocalId = maxId + 1
      }

      const newTodo: Todo = {
        userId: input.userId,
        id: this.nextLocalId++,
        title: input.title,
        completed: false,
      }

      this.todos = [newTodo, ...this.todos]
    },
  },
})
