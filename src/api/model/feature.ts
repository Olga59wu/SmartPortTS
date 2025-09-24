import config from '@/config'
import { makeAction, makeActionById } from '../_http'
import type { ApiModule } from '../_types'

export type Feature = { id: string; name: string; status: 'on'|'off' }
export type CreateFeatureDto = { name: string }
export type UpdateFeatureDto = { name?: string; status?: 'on'|'off' }

const base = `${config.API_URL}/fe/Feature`

const feature: ApiModule = {
  list: makeAction(`${base}/`, '列表'),
  add: makeAction(`${base}/`, '新增'),
  detail: makeActionById(base, '單筆查詢'),
  update: makeActionById(base, '修改'),
  delete: makeActionById(base, '刪除'),
}

export default feature