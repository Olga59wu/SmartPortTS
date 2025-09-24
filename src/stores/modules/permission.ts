// src/stores/modules/permission.ts
import { defineStore } from 'pinia'
import router from '@/router'
import { storageSession } from '@/utils/storage'
import { useUserStore } from './user'
import constantMenus from '@/config/router'
import { ElMessageBox } from 'element-plus'
import { t } from '@locales'
import type {
  RouteComponent,
  RouteRecordRaw,
  RouteMeta,
} from 'vue-router'

const PERMISSION_KEY = 'PERMISSION'
const MENU_KEY = 'MENU'
const SETTING_MENU_KEY = 'SETTING_MENU'


export type IframeType = 'iframe'
export type RoleCode = string

export type MenuMeta = RouteMeta & {
  /** 特殊型別：外部 iframe 頁 */
  type?: IframeType
  /** 外部連結的實際網址（當 type=iframe 時會被填入） */
  url?: string
  /** 權限角色碼 */
  role?: RoleCode[]
  /** 要不要把 route params 當作 props 傳給元件 */
  props?: boolean
  /** 動態麵包屑（扁平化時填入） */
  breadcrumb?: RouteRecordRaw[]
}

/** 後端或設定檔給的原始「菜單樹」節點 */
export interface RawMenuItem {
  path: string
  name: string
  meta?: MenuMeta
  redirect?: string
  component?: string  // 對應 /src/views/** 檔案路徑片段
  children?: RawMenuItem[]
}

/** 轉成 Router 可吃的型別（強化 meta） */
export type AppRoute = RouteRecordRaw & { meta: MenuMeta }

/* =========================
 * Helpers
 * =======================*/

/** 讓 storageSession 取到的結果穩定是陣列 */
function ssGetArray<T = any>(key: string): T[] {
  const val = storageSession.getItem<T[] | '' | null>(key)
  return Array.isArray(val) ? val : []
}

/** 取到字串陣列（如權限碼） */
function ssGetStrArray(key: string): string[] {
  const val = storageSession.getItem<string[] | '' | null>(key)
  return Array.isArray(val) ? val : []
}

/** 過濾樹（回傳「新樹」不汙染入參） */
function treeFilter<T extends { children?: T[] }>(
  tree: T[],
  predicate: (node: T) => boolean
): T[] {
  return tree
    .map(node => ({ ...node }))
    .filter(node => {
      if (node.children) node.children = treeFilter(node.children, predicate)
      return predicate(node) || (node.children && node.children.length > 0)
    })
}

/** 動態載入視圖元件（/src/views/**） */
const modules = import.meta.glob('/src/views/**/*.{vue,js,md}') as Record<
  string,
  () => Promise<{ default: RouteComponent }>
>

function loadComponent(component?: string): AppRoute['component'] {
  if (component) {
    const key = Object.keys(modules).find(k => k.includes(component))
    if (key) return modules[key]
  }
  // fallback：404 頁
  return () => import('@/layout/other/page_404.vue')
}

/** 從 RawMenuItem 轉成 RouteRecordRaw（遞迴） */
function filterAsyncRouter(list: RawMenuItem[]): AppRoute[] {
  const res: AppRoute[] = []
  for (const item of list) {
    const meta: MenuMeta = item.meta ?? {}

    // 特殊：外部連結 iframe
    if (meta.type === 'iframe') {
      meta.url = item.path
      item.path = `/i/${item.name}`
    }

    const route: AppRoute = {
      path: item.path,
      name: item.name,
      meta,
      redirect: item.redirect,
      component: loadComponent(item.component),
      // children: 只有在有值時才帶入，避免型別不合
      ...(item.children ? { children: filterAsyncRouter(item.children) } : {}),
      // props：布林或物件都允許
      ...(meta.props ? { props: meta.props } : { props: false }),
    }
    res.push(route)
  }
  return res
}

/** 路由扁平化，並在 meta.breadcrumb 塞入路徑 */
function flatAsyncRoutes(routes: AppRoute[], breadcrumb: AppRoute[] = []): AppRoute[] {
  const res: AppRoute[] = []
  for (const r of routes) {
    const cur = { ...r }
    const children = (cur.children as AppRoute[] | undefined) ?? undefined

    if (children && children.length) {
      const childrenBreadcrumb = [...breadcrumb, cur]
      // 當前節點不帶 children 的一份（只用來點選當頁）
      const shallow: AppRoute = { ...cur, children: undefined }
      shallow.meta = { ...shallow.meta, breadcrumb: childrenBreadcrumb }
      res.push(shallow)
      // 展開子節點
      res.push(...flatAsyncRoutes(children, childrenBreadcrumb))
    } else {
      const tmpBreadcrumb = [...breadcrumb, cur]
      cur.meta = { ...cur.meta, breadcrumb: tmpBreadcrumb }
      res.push(cur)
    }
  }
  return res
}

/* =========================
 * Store
 * =======================*/

export const usePermissionStore = defineStore('permissionStore', {
  state: () => ({
    constantMenus: (constantMenus as RawMenuItem[]),
    wholeMenus: [] as RawMenuItem[],
    dynmicMenus: ssGetArray<RawMenuItem>(MENU_KEY),
    permission: ssGetStrArray(PERMISSION_KEY),
    settingMenu: ssGetArray<RawMenuItem>(SETTING_MENU_KEY),
  }),

  actions: {
    SET_DYNMIC_MENUS(menus?: RawMenuItem[]) {
      if (menus && menus.length > 0) {
        this.dynmicMenus = menus
        storageSession.setItem(MENU_KEY, menus)
      } else {
        this.dynmicMenus = []
        storageSession.removeItem(MENU_KEY)
      }
    },

    SET_SETTING_MENU(menu?: RawMenuItem[]) {
      if (menu && menu.length > 0) {
        this.settingMenu = menu
        storageSession.setItem(SETTING_MENU_KEY, menu)
      } else {
        this.settingMenu = []
        storageSession.removeItem(SETTING_MENU_KEY)
      }
    },

    SET_PERMISSION(permission?: string[]) {
      if (permission && permission.length > 0) {
        this.permission = permission
        storageSession.setItem(PERMISSION_KEY, permission)
      } else {
        this.permission = []
        storageSession.removeItem(PERMISSION_KEY)
      }
    },

    /** 初始化授權路由（若沒有 dynmicMenus 會自行取） */
    initAuthRoute(): Promise<void> {
      return new Promise((resolve, reject) => {
        if (this.dynmicMenus?.length > 0) {
          this.getWholeMenus()
            .then(res => this.handleAsyncRoutes(res))
            .then(() => resolve())
            .catch(() => { /* 忽略 */ })
        } else {
          this.getDynmicMenus()
            .then(() => this.getWholeMenus())
            .then(res => {
              if (res.length === 0) {
                ElMessageBox.alert(
                  t('systemNotification.accountNoMenu'),
                  t('systemNotification.error403'),
                  { type: 'error', center: true }
                )
                useUserStore().resetUserLogin()
                reject(new Error(t('systemNotification.accountNoMenu')))
              } else {
                return this.handleAsyncRoutes(res)
              }
            })
            .then(() => resolve())
            .catch(error => reject(error))
        }
      })
    },

    /** 把動態路由掛到 router（預設掛在名為 'layout' 的父路由底下） */
    handleAsyncRoutes(routesList: RawMenuItem[]): Promise<void> {
      return new Promise((resolve) => {
        let asyncRouter = filterAsyncRouter(routesList)
        asyncRouter = flatAsyncRoutes(asyncRouter)
        asyncRouter.forEach(item => {
          router.addRoute('layout', item)
        })
        resolve()
      })
    },

    /** 合併常駐菜單 + 動態菜單（並依使用者角色過濾常駐菜單） */
    getWholeMenus(): Promise<RawMenuItem[]> {
      return new Promise(resolve => {
        const userInfo = useUserStore().userInfo as { roles?: RoleCode[] } | null
        const userRoles = userInfo?.roles ?? []

        const userMenu = treeFilter<RawMenuItem>(this.constantMenus, node => {
          return node.meta?.role
            ? (node.meta.role as RoleCode[]).some(r => userRoles.includes(r))
            : true
        })

        const allMenus = [...userMenu, ...this.dynmicMenus]
        this.wholeMenus = allMenus
        resolve(allMenus)
      })
    },

    /** 從 session 取動態菜單（若要改為打 API，可在這裡換實作） */
    getDynmicMenus(): Promise<RawMenuItem[]> {
      return new Promise(resolve => {
        const menus = ssGetArray<RawMenuItem>(MENU_KEY)
        this.dynmicMenus = menus
        resolve(menus)
      })
    },

    /** 清空權限相關狀態 */
    resetPermissionStore() {
      this.wholeMenus = []
      this.dynmicMenus = []
      this.permission = []
      this.settingMenu = []
    },
  },
})