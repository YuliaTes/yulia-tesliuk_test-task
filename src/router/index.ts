import { createRouter, createWebHistory } from 'vue-router'
import LoginPage from '../pages/LoginPage.vue'
import TodosPage from '../pages/TodosPage.vue'
import { pinia } from '../pinia'
import { useUsersStore } from '../stores/usersStore'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', component: LoginPage, meta: { guestOnly: true } },
    { path: '/todos', component: TodosPage, meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/login' },
  ],
})

router.beforeEach((to) => {
  const users = useUsersStore(pinia)

  if (to.meta.requiresAuth && !users.isAuthed) return '/login'
  if (to.meta.guestOnly && users.isAuthed) return '/todos'

  return true
})

export default router
