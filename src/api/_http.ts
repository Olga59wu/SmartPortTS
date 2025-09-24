import type { AxiosRequestConfig } from 'axios'
import { request } from '@/utils/request'

/** 1) 集合資源（不帶 id） */
export const makeAction = (url: string, name?: string) => ({
  url, name,
  get<TRes = unknown, Q extends Record<string, unknown> | void = void>(params?: Q, cfg?: AxiosRequestConfig) {
    return request.get<TRes>(url, params, cfg)
  },
  post<TRes = unknown, D = unknown>(data?: D, cfg?: AxiosRequestConfig) {
    return request.post<TRes>(url, data, cfg)
  },
  put<TRes = unknown, D = unknown>(data?: D, cfg?: AxiosRequestConfig) {
    return request.put<TRes>(url, data, cfg)
  },
  patch<TRes = unknown, D = unknown>(data?: D, cfg?: AxiosRequestConfig) {
    return request.patch<TRes>(url, data, cfg)
  },
  delete<TRes = unknown, Q extends Record<string, unknown> | void = void>(params?: Q, cfg?: AxiosRequestConfig) {
    return request.delete<TRes>(url, params, cfg)
  },
})

/** 2) /base/:id/ */
export const makeActionById = (baseUrl: string, name?: string) => {
  const path = (id: string | number) => `${baseUrl}/${id}/`
  return {
    url: baseUrl, name,
    get<TRes = unknown>(id: string | number, params?: Record<string, unknown>, cfg?: AxiosRequestConfig) {
      return request.get<TRes>(path(id), params, cfg)
    },
    post<TRes = unknown, D = unknown>(id: string | number, data?: D, cfg?: AxiosRequestConfig) {
      return request.post<TRes>(path(id), data, cfg)
    },
    put<TRes = unknown, D = unknown>(id: string | number, data?: D, cfg?: AxiosRequestConfig) {
      return request.put<TRes>(path(id), data, cfg)
    },
    patch<TRes = unknown, D = unknown>(id: string | number, data?: D, cfg?: AxiosRequestConfig) {
      return request.patch<TRes>(path(id), data, cfg)
    },
    delete<TRes = unknown>(id: string | number, cfg?: AxiosRequestConfig) {
      return request.delete<TRes>(path(id), undefined, cfg)
    },
  }
}

/** 3) /base/:a/:b/...（多段動態路徑） */
export const makeActionByPath = <P>(
  baseUrl: string,
  build: (p: P) => string,
  name?: string
) => {
  const path = (p: P) => `${baseUrl}/${build(p)}/`
  return {
    url: baseUrl, name,
    get<TRes = unknown>(p: P, params?: Record<string, unknown>, cfg?: AxiosRequestConfig) {
      return request.get<TRes>(path(p), params, cfg)
    },
    post<TRes = unknown, D = unknown>(p: P, data?: D, cfg?: AxiosRequestConfig) {
      return request.post<TRes>(path(p), data, cfg)
    },
    put<TRes = unknown, D = unknown>(p: P, data?: D, cfg?: AxiosRequestConfig) {
      return request.put<TRes>(path(p), data, cfg)
    },
    patch<TRes = unknown, D = unknown>(p: P, data?: D, cfg?: AxiosRequestConfig) {
      return request.patch<TRes>(path(p), data, cfg)
    },
    delete<TRes = unknown>(p: P, cfg?: AxiosRequestConfig) {
      return request.delete<TRes>(path(p), undefined, cfg)
    },
  }
}

/** 下載 blob 的小工具（可與第三參數 cfg 合併） */
export const withBlob = (cfg?: AxiosRequestConfig): AxiosRequestConfig => ({
  responseType: 'blob',
  ...cfg,
})