import type { AxiosRequestConfig } from 'axios'

export interface ApiActionBase { url: string; name?: string }

export interface ApiAction extends ApiActionBase {
  get  <TRes = unknown, Q extends Record<string, unknown> | void = void>(params?: Q, cfg?: AxiosRequestConfig): Promise<TRes>
  post <TRes = unknown, D = unknown>(data?: D, cfg?: AxiosRequestConfig): Promise<TRes>
  put  <TRes = unknown, D = unknown>(data?: D, cfg?: AxiosRequestConfig): Promise<TRes>
  patch<TRes = unknown, D = unknown>(data?: D, cfg?: AxiosRequestConfig): Promise<TRes>
  // ⬇️ delete 使用「query 參數」而非 body
  delete<TRes = unknown, Q extends Record<string, unknown> | void = void>(params?: Q, cfg?: AxiosRequestConfig): Promise<TRes>
}

export interface ApiActionById extends ApiActionBase {
  get  <TRes = unknown, Id extends string | number = string>(id: Id, params?: Record<string, unknown>, cfg?: AxiosRequestConfig): Promise<TRes>
  post <TRes = unknown, Id extends string | number = string, D = unknown>(id: Id, data?: D, cfg?: AxiosRequestConfig): Promise<TRes>
  put  <TRes = unknown, Id extends string | number = string, D = unknown>(id: Id, data?: D, cfg?: AxiosRequestConfig): Promise<TRes>
  patch<TRes = unknown, Id extends string | number = string, D = unknown>(id: Id, data?: D, cfg?: AxiosRequestConfig): Promise<TRes>
  delete<TRes = unknown, Id extends string | number = string>(id: Id, cfg?: AxiosRequestConfig): Promise<TRes>
}

export type ApiModule = Record<string, ApiAction | ApiActionById>