import config from '@/config'
import { makeAction, makeActionById, makeActionByPath } from '../_http'
import type { ApiModule } from '../_types'

const base = `${config.API_URL}/rsrc/media`
const downloadBase = `${config.API_URL}/rsrc/media/download`

const rsrc: ApiModule = {
  // 新增媒體空間（POST + query：呼叫時用 config.params）
  add: makeAction(base, '新增媒體空間'),

  // 上傳檔案：/rsrc/media/:MediaID/
  upload: makeActionById(base, '上傳檔案'),

  // 刪檔：/rsrc/media/:MediaID/:FileName/
  delFile: makeActionByPath<{ mediaId: string | number; fileName: string }>(
    base,
    p => `${p.mediaId}/${p.fileName}`,
    '刪除檔案'
  ),

  // 下載全部檔案（blob）：/rsrc/media/download/:MediaID/
  downloadFileMedia: makeActionById(downloadBase, '下載全部檔案'),
}

export default rsrc