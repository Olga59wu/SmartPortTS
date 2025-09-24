import type { AxiosInstance } from 'axios'
import MockAdapter from 'axios-mock-adapter'
import config from '@/config'

/**
 * 開發用假 API
 * 帳號: admin, 密碼: 1234
 * 成功回 { token }, 可再打 /auth/profile/
 */
export function setupHttpMock(instance: AxiosInstance) {
  const mock = new MockAdapter(instance, { delayResponse: 600 }) // 模擬延遲
  const base = config.API_URL

  // 登入
  mock.onPost(`${base}/auth/login/`).reply(req => {
    const body = safeJSON(req.data)
    const { username, password } = body || {}
    if (username === 'admin' && password === '1234') {
      return [200, { token: 'mock-token-123456' }]
    }
    return [401, { message: '帳號或密碼錯誤' }]
  })

  // 取個人資料（帶 Authorization: Bearer mock-token-xxxx）
  mock.onGet(`${base}/auth/profile/`).reply(req => {
    const auth = (req.headers?.Authorization || req.headers?.authorization) as string | undefined
    if (auth && auth.includes('mock-token-')) {
      return [200, { id: '1', name: 'Admin' }]
    }
    return [401, { message: '未授權' }]
  })
  const featureList = [
    { id: 'ft-1', name: 'Dashboard', status: 'on' },
    { id: 'ft-2', name: 'Upload',    status: 'off' },
    { id: 'ft-3', name: 'Reports',   status: 'on' },
    { id: 'ft-4', name: 'Users',     status: 'on' },
  ]

  mock.onGet(`${base}/fe/Feature/`).reply(cfg => {
    const q = String(cfg.params?.q ?? '').toLowerCase()
    let data = featureList
    if (q) data = data.filter(i => i.name.toLowerCase().includes(q))

    const page = Number(cfg.params?.page ?? 1)
    const pageSize = Number(cfg.params?.pageSize ?? data.length)
    const start = (page - 1) * pageSize
    const items = data.slice(start, start + pageSize)

    return [200, { items, total: data.length }]
  })
  // 其他路由交給真後端（有需要再逐步補 mock）
  mock.onAny().passThrough()
}

function safeJSON(input: any) {
  try { return typeof input === 'string' ? JSON.parse(input) : input } catch { return null }
}