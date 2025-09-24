import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteLocationNormalized, NavigationGuardNext } from 'vue-router'
import systemRouter from './system-router'

import cookies from '@/utils/cookie'

const routes = systemRouter

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// 預設標題
document.title = 'My App'

// 取代原本的 beforeEach：同時處理標題 + 登入檢查
router.beforeEach((to: RouteLocationNormalized, _from: RouteLocationNormalized, next: NavigationGuardNext) => {
  document.title = to.meta?.title ? `${to.meta.title} - My App` : 'My App'

  // 如果這條路由是公開頁（例如登入、404），就略過驗證
  if (to.meta?.public) return next()

  const token = cookies.get('TOKEN')
  const isLogin = to.name === 'Login'

  if (!token && !isLogin) {
    // 未登入要進保護頁 → 導到登入，並帶回原本想去的頁面
    return next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (token && isLogin) {
    // 已登入卻去登入頁 → 送回首頁（如果你的首頁不是 Home 就改這裡）
    return next({ name: 'Home' })
  }
  next()
})

router.afterEach(() => {
  // NProgress.done()
})

router.onError((error) => {
  console.error('路由錯誤:', error.message)
})

export default router