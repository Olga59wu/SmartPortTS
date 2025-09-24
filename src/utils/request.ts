import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  AxiosHeaders,
} from 'axios'
import sysConfig from '@/config'
import cookies from '@/utils/cookie'
import { storageLocal } from '@/utils/storage'
import { setupHttpMock } from '@/mocks/http'

// 先 cookie，再 storageLocal（支援 AES/TTL），最後退到原生 localStorage('token')
const TOKEN_KEY = 'TOKEN' // 與 store 保持一致
let getTokenFn: () => string | null = () =>
  cookies.get(TOKEN_KEY) ||
  storageLocal.getItem<string>(TOKEN_KEY) || // 你的 LocalStorageProxy 會自動處理解密/過期
  localStorage.getItem('token')              // 舊專案相容

export function bindGetToken(fn: () => string | null) { getTokenFn = fn }

/** 統一的 HTTP 錯誤型別 */
export class HttpError extends Error {
  status?: number
  code?: string
  payload?: unknown
  constructor(message: string, opts?: { status?: number; code?: string; payload?: unknown }) {
    super(message)
    this.name = 'HttpError'
    Object.assign(this, opts)
  }
}

class AxiosProxy {
  instance: AxiosInstance

  constructor(axiosConfig: AxiosRequestConfig = {}) {
    this.instance = axios.create({
      baseURL: axiosConfig.baseURL || sysConfig.API_URL,
      timeout: axiosConfig.timeout ?? sysConfig.TIMEOUT,
      headers: {
        ...(sysConfig.HEADERS ?? {}),
        ...(axiosConfig.headers ?? {}),
      },
    })
    // 只有在開發且開啟 mock 才啟動假 API
    if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true') {
      setupHttpMock(this.instance)
    }
    this.setInterceptor()
  }

  private setInterceptor() {
    // Request：塞共用 headers / token
    this.instance.interceptors.request.use(
      (config) => {
        const token = getTokenFn()
        if (!config.headers) config.headers = AxiosHeaders.from({})
        Object.assign(config.headers, sysConfig.HEADERS ?? {})
        if (token) {
          (config.headers as any)[sysConfig.TOKEN_NAME] = `${sysConfig.TOKEN_PREFIX}${token}`
        }
        return config
      },
      (error) => Promise.reject(error)
    )

    // Response：攤平 data；統一錯誤
    this.instance.interceptors.response.use(
      (res) => {
        // 若後端是 { code, message, data } 想統一判斷，可改為：
        // const d = res.data
        // if (d && typeof d === 'object' && 'code' in d) {
        //   if ((d as any).code !== 0) throw new HttpError((d as any).message ?? 'API Error', { payload: d })
        //   return (d as any).data
        // }
        return res.data
      },
      (err: AxiosError) => {
        const status = err.response?.status
        const payload = err.response?.data
        const code = err.code
        const message =
          (payload as any)?.message || err.message || `HTTP Error${status ? ` (${status})` : ''}`
        return Promise.reject(new HttpError(message, { status, code, payload }))
      }
    )
  }
}

/** 需要不同 baseURL/timeout 時可另外建立實例；多數情況用預設單例即可 */
export function createRequest(config: AxiosRequestConfig = {}) {
  const proxy = new AxiosProxy(config)
  const instance = proxy.instance

  function get<T = unknown, Q extends Record<string, unknown> | void = void>(
    url: string, params?: Q, cfg: AxiosRequestConfig = {}
  ) {
    return instance.get<T>(url, { ...cfg, params }).then(res => res as T)
  }

  function del<T = unknown, Q extends Record<string, unknown> | void = void>(
    url: string, params?: Q, cfg: AxiosRequestConfig = {}
  ) {
    return instance.delete<T>(url, { ...cfg, params }).then(res => res as T)
  }

  function post<T = unknown, D = unknown>(
    url: string, data?: D, cfg: AxiosRequestConfig = {}
  ) {
    return instance.post<T>(url, data, cfg).then(res => res as T)
  }

  function put<T = unknown, D = unknown>(
    url: string, data?: D, cfg: AxiosRequestConfig = {}
  ) {
    return instance.put<T>(url, data, cfg).then(res => res as T)
  }

  function patch<T = unknown, D = unknown>(
    url: string, data?: D, cfg: AxiosRequestConfig = {}
  ) {
    return instance.patch<T>(url, data, cfg).then(res => res as T)
  }

  return { get, post, put, patch, delete: del }
}

/** 預設單例 */
export const request = createRequest()