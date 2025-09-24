<template>
  {{ $t('systemNavMenu.dashboard') }}
  <div class="p-6">
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-xl font-bold">Feature 列表</h1>
      <div class="flex gap-2">
        <input
          v-model.trim="query.search"
          type="text"
          placeholder="搜尋名稱…"
          class="px-3 py-1 border rounded"
          @keyup.enter="onRefresh"
        />
        <button
          class="px-3 py-1 text-white bg-black rounded disabled:opacity-60"
          :disabled="loading"
          @click="onRefresh"
        >
          重新整理
        </button>
      </div>
    </div>

    <p v-if="error" class="mb-3 text-red-600">{{ error }}</p>

    <div class="overflow-x-auto border rounded">
      <table class="min-w-full text-sm">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-4 py-2 text-left">ID</th>
            <th class="px-4 py-2 text-left">名稱</th>
            <th class="px-4 py-2 text-left">狀態</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="3" class="px-4 py-6 text-center">載入中…</td>
          </tr>
          <tr v-else-if="rows.length === 0">
            <td colspan="3" class="px-4 py-6 text-center text-gray-500">目前沒有資料</td>
          </tr>
          <tr v-else v-for="item in rows" :key="item.id" class="border-t">
            <td class="px-4 py-2">{{ item.id }}</td>
            <td class="px-4 py-2">{{ item.name }}</td>
            <td class="px-4 py-2">
              <span :class="item.status === 'on' ? 'text-green-600' : 'text-gray-500'">
                {{ item.status === 'on' ? '啟用' : '停用' }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mt-3 text-sm text-gray-600">
      共 {{ total }} 筆
    </div>
  </div>
</template>

<!-- src/views/HomeView.vue -->
<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import api from '@/api'
import type { Feature } from '@/api/model/feature'

/** 兼容常見回傳：純陣列或 {items|list|data,total} */
type ListRes =
  | Feature[]
  | { items?: Feature[]; list?: Feature[]; data?: Feature[]; total?: number }

const loading = ref(false)
const error = ref('')
const rows = ref<Feature[]>([])
const total = ref(0)

/** 簡單查詢參數（依你後端替換鍵名即可） */
const query = reactive({ page: 1, pageSize: 10, search: '' })

const fetchList = async() => {
  loading.value = true
  error.value = ''
  try {
    const res = await api.feature.list.get< ListRes, { page?: number; pageSize?: number; q?: string } >({
      page: query.page,
      pageSize: query.pageSize,
      q: query.search || undefined,
    })

    const arr = Array.isArray(res) ? res : (res.items || res.list || res.data || [])
    rows.value = (arr ?? []) as Feature[]
    total.value = Array.isArray(res) ? rows.value.length : (res.total ?? rows.value.length)
  } catch (e: any) {
    error.value = e?.message ?? '載入失敗'
    rows.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const onRefresh = () => {
  query.page = 1
  fetchList()
}

onMounted(fetchList)
</script>
