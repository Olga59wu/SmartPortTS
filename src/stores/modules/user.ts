import { defineStore } from 'pinia'
import { storageSession, storageLocal } from '@/utils/storage'
import cookies from '@/utils/cookie'
import sysConfig from '@/config'
import api from '@/api'
import { ElMessage } from 'element-plus'
import { t } from '@locales'

import { useKeepAliveStore } from './keep-alive'
import { usePermissionStore } from './permission'

const USER_INFO_KEY = 'USER_INFO'
const TOKEN_KEY = 'TOKEN'
const LANG_KEY = 'APP_LANG'

type LoginPayload =
  | { username: string; password: string } // 一般帳密
  | { credential: string }                 // 第三方憑證（保留擴充）

type SimpleProfile = { id?: string; name?: string; [k: string]: any } | Record<string, any>

export const useUserStore = defineStore('user', {
  state: () => ({
    token: cookies.get(TOKEN_KEY) ?? '',
    userInfo: storageSession.getItem(USER_INFO_KEY) as SimpleProfile | null,
  }),

  actions: {
    /** 寫入 token（cookie 為主；如需也可同步到自家 localStorage，具 AES/TTL） */
    SET_TOKEN(token?: string) {
      this.token = token ?? ''
      cookies.set(TOKEN_KEY, this.token, { secure: true, sameSite: 'Lax', days: 7 })
      // （可選）也寫到 LocalStorageProxy：7 天
      // storageLocal.setItem(TOKEN_KEY, this.token, 7 * 24 * 60 * 60)
    },

    /** 寫入使用者資訊（進 sessionStorage） */
    SET_USERINFO(info: SimpleProfile) {
      storageSession.setItem(USER_INFO_KEY, info)
      this.userInfo = info
    },

    /** 登入：由 store 呼叫 API，成功後存 cookie、（可選）初始化權限路由 */
    async login(payload: LoginPayload) {
      try {
        const language = storageLocal.getItem(LANG_KEY) || sysConfig.LANG
        const body: any =
          'credential' in payload
            ? { language, credential: payload.credential }
            : { language, username: payload.username, password: payload.password }

        const res = await api.auth.login.post<any, any>(body)

        // 相容兩種回傳：A) {status:'success', responseData:{jwt, userInfo, ...}}  B) {token: '...'}
        const ok = res?.status === 'success' || !!res?.token
        if (!ok) throw new Error(res?.message || 'login failed')

        const token = res?.responseData?.jwt || res?.token
        this.SET_TOKEN(token)

        // 取回個人資料：若登入回應已含 userInfo 就用，否則再打 /auth/profile
        let profile: SimpleProfile | null = null
        if (res?.responseData?.userInfo) {
          profile = res.responseData.userInfo
        } else {
          try {
            const p = await api.auth.profile.get<{ id: string; name: string }>()
            profile = p
          } catch {
            profile = {}
          }
        }
        this.SET_USERINFO(profile || {})

        // （可選）權限與動態路由：若後端有提供菜單就初始化
        const perm = usePermissionStore()
        const dynMenus = res?.responseData
          ? [...(res.responseData.methodMenu ?? []), ...(res.responseData.settingMenu ?? [])]
          : []
        const settingMenu = res?.responseData?.settingMenu ?? []
        if (dynMenus.length) perm.SET_DYNMIC_MENUS(dynMenus)
        if (settingMenu.length) perm.SET_SETTING_MENU(settingMenu)
        if (dynMenus.length || settingMenu.length) perm.initAuthRoute()

        ElMessage.success(t('systemNotification.loginSuccess') || '登入成功')
        return { ok: true }
      } catch (err: any) {
        console.error('登入發生問題：', err)
        ElMessage.error(t('systemNotification.loginFailed') || (err?.message ?? '登入失敗'))
        return { ok: false, error: err }
      }
    },

    /** 登出／重置登入狀態 */
    resetUserLogin() {
      this.token = ''
      this.userInfo = null
      this.clearStorage()
      useKeepAliveStore().resetKeepAliveStore()
      usePermissionStore().resetPermissionStore()
    },

    clearStorage() {
      cookies.remove(TOKEN_KEY)
      storageSession.clear()
    },

    clearCache() {
      return new Promise<void>((resolve) => {
        storageLocal.clear()
        this.resetUserLogin()
        resolve()
      })
    },
  },
})