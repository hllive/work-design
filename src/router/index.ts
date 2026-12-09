import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('../views/IndexView.vue'),
    },
    {
      path: '/form',
      name: 'Form',
      component: () => import('../views/FormView.vue'),
    },
  ],
})

export default router
