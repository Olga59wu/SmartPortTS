<template>
  <div class="min-h-[70vh] w-full flex items-center justify-center p-6">
    <div class="w-full max-w-sm p-6 bg-white border shadow-lg rounded-2xl border-black/5">
      <h1 class="mb-1 text-2xl font-bold text-center">請輸入帳號與密碼</h1>

      <form @submit.prevent="onSubmit" class="mt-4 space-y-3">
        <input
          v-model.trim="form.username"
          type="text"
          placeholder="帳號（admin）"
          autocomplete="username"
          class="w-full px-3 py-2 border rounded-lg border-black/10 focus:outline-none focus:ring-2 focus:ring-black/20"
        />

        <div class="relative">
          <input
            v-model="form.password"
            :type="showPassword ? 'text' : 'password'"
            placeholder="密碼（1234）"
            autocomplete="current-password"
            class="w-full px-3 py-2 pr-16 border rounded-lg border-black/10 focus:outline-none focus:ring-2 focus:ring-black/20"
          />
          <button type="button" class="absolute text-xs -translate-y-1/2 right-2 top-1/2 text-black/60 hover:text-black" @click="showPassword = !showPassword">
            {{ showPassword ? '隱藏' : '顯示' }}
          </button>
        </div>

        <p v-if="errorMsg" class="text-sm text-center text-red-600">{{ errorMsg }}</p>

        <button type="submit" class="w-full py-2 font-medium text-white bg-black rounded-lg disabled:opacity-60" :disabled="loading">
          <span v-if="!loading">登入</span>
          <span v-else>登入中…</span>
        </button>
      </form>

      <p class="mt-4 text-xs text-center text-black/50">
        這次登入會把 token 存到 cookie（TOKEN），之後請求會自動帶上 Authorization。
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'

const user = useUserStore()
const router = useRouter()
const route = useRoute()

const form = reactive({ username: 'admin', password: '1234' }) // 方便測試
const showPassword = ref(false)
const loading = ref(false)
const errorMsg = ref('')

async function onSubmit() {
  if (!form.username || !form.password) { errorMsg.value = '請輸入帳號與密碼'; return }
  loading.value = true; errorMsg.value = ''
  const { ok, error } = await user.login({ username: form.username, password: form.password })
  loading.value = false
  if (ok) {
    const redirect = (route.query.redirect as string) || '/home'
    router.replace(redirect)
  } else {
    errorMsg.value = error?.message ?? '登入失敗'
  }
}
</script>

