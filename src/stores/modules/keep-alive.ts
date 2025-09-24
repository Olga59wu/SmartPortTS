import { defineStore } from 'pinia'

export interface KeepAliveState {
  /** 需要被 KeepAlive 的元件名稱（對應 <KeepAlive :include="..."> 的字串清單） */
  keepAliveRoute: string[]
  /** 切換 RouterView 用的 key（用來強制重渲染） */
  routeKey: string | number | null
  /** 是否顯示 RouterView（可用於重掛載） */
  routeShow: boolean
}

export const useKeepAliveStore = defineStore('keepAlive', {
  state: (): KeepAliveState => ({
    keepAliveRoute: [],
    routeKey: null,
    routeShow: true,
  }),

  actions: {
    pushKeepAlive(component: string) {
      if (!this.keepAliveRoute.includes(component)) {
        this.keepAliveRoute.push(component)
      }
    },

    removeKeepAlive(component: string) {
      const index = this.keepAliveRoute.indexOf(component)
      if (index !== -1) {
        this.keepAliveRoute.splice(index, 1)
      }
    },

    resetKeepAliveStore() {
      this.keepAliveRoute = []
      this.routeKey = null
      this.routeShow = true
    },

    setRouteKey(key: string | number | null) {
      this.routeKey = key
    },

    setRouteShow(show: boolean) {
      this.routeShow = show
    },
  },
})