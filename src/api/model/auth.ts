import config from '@/config'
import { makeAction } from '../_http'
import type { ApiModule } from '../_types'

export type LoginDto = { username: string; password: string }
export type LoginRes = { token: string }

const base = `${config.API_URL}/auth`

const auth: ApiModule = {
  login: makeAction(`${base}/login/`, '登入'),
  profile: makeAction(`${base}/profile/`, '個人資料'),
}
export default auth