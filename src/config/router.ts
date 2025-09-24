export type RoleCode = string
export type IframeType = 'iframe'

// 路由 meta（可依需求再擴充）
export interface MenuMeta {
  icon?: string
  title?: string
  role?: RoleCode[]        // 允許的角色（有任一符合即可顯示）
  type?: IframeType        // 特殊：外部 iframe 頁
  url?: string             // 當 type=iframe 時會被填入實際網址
  props?: boolean          // 是否把 route params 當 props 傳給 component
  [key: string]: any       // 其餘自定欄位
}

// 靜態選單/路由節點（與動態路由同結構）
export interface RawMenuItem {
  name: string
  path: string
  component?: string       // 對應 /src/views/** 路徑片段（交由 import.meta.glob 動態載入）
  redirect?: string
  meta?: MenuMeta
  children?: RawMenuItem[]
}

/** 左側選單的靜態路由（會在動態路由之前顯示） */
const routes: RawMenuItem[] = [
  // 範例：
  // {
  //   name: 'demo',
  //   path: '/demo',
  //   meta: { icon: 'el-icon-eleme-filled', title: '演示', role: ['SA'] },
  //   children: [
  //     {
  //       name: 'demopage',
  //       path: '/demopage',
  //       component: 'test/autocode/index',
  //       meta: { icon: 'el-icon-menu', title: '演示頁面', role: ['SA'] },
  //     },
  //   ],
  // },
]

export default routes