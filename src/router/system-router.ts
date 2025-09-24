import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  // 進站就導到登入頁
  { path: '/', redirect: { name: 'Login' } },

  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登入', public: true },
  },
  // Home 改到 /home（避免和 / 衝突）
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '首頁' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '找不到頁面', public: true },
  },
]


export default routes