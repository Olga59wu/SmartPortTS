import config from '@/config'
import { makeAction } from '../_http'
import type { ApiModule } from '../_types'

export type ByLatLngDto = { lat: number; lng: number; from?: string; to?: string }
export type FourDaysRes = unknown

const weather: ApiModule = {
  byLatLngToFourDays: makeAction(`${config.API_URL}/weather/byLatLngToFourDays/`, '未來四天天氣'),
}

export default weather