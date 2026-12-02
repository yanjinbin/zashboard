<template>
  <div
    v-if="visible"
    class="border-warning/30 bg-base-100/90 fixed top-16 right-3 z-20 flex h-9 w-[min(430px,calc(100vw-1.5rem))] items-center gap-2 overflow-hidden rounded-full border px-3 shadow-sm backdrop-blur-md"
  >
    <InformationCircleIcon class="text-warning h-4 w-4 shrink-0" />
    <div class="marquee min-w-0 flex-1 overflow-hidden">
      <div class="marquee-track text-base-content/80 text-xs">
        <span class="pr-10">{{ text }}</span>
        <span
          class="pr-10"
          aria-hidden="true"
          >{{ text }}</span
        >
      </div>
    </div>
    <button
      class="text-base-content/50 hover:bg-base-200 hover:text-base-content shrink-0 rounded-full px-1.5 py-0.5 text-[10px] whitespace-nowrap transition-colors"
      @click="dismissToday"
    >
      今日不见
    </button>
    <button
      class="text-base-content/50 hover:bg-base-200 hover:text-base-content shrink-0 rounded-full px-1.5 py-0.5 text-[10px] whitespace-nowrap transition-colors"
      @click="dismissForever"
    >
      再也不见
    </button>
  </div>
</template>

<script setup lang="ts">
import { InformationCircleIcon } from '@heroicons/vue/24/outline'
import { useStorage } from '@/composables/use-storage'
import { proxyGroupList } from '@/assembly/proxies/state'
import { proxiesTabShow } from '@/store/proxies'
import { PROXY_TAB_TYPE } from '@/constant'
import { computed } from 'vue'

const GROUP_NAME = 'AI晚高峰电信联通优化组'
const NOTICE_KEY = 'config/proxies-relay-notice'

type NoticeState = {
  forever?: boolean
  until?: string
}

const state = useStorage<NoticeState>(NOTICE_KEY, {})

const text = `电信 / 联通宽带用户：晚高峰若 AI 专用节点不稳定或频繁掉线，可切换到「${GROUP_NAME}」。`

const today = () => {
  const d = new Date()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

const visible = computed(
  () =>
    proxiesTabShow.value === PROXY_TAB_TYPE.PROXIES &&
    proxyGroupList.value.includes(GROUP_NAME) &&
    !state.value.forever &&
    state.value.until !== today(),
)

const dismissToday = () => {
  state.value = { ...state.value, until: today() }
}

const dismissForever = () => {
  state.value = { ...state.value, forever: true }
}
</script>

<style scoped>
.marquee-track {
  display: inline-flex;
  white-space: nowrap;
  animation: proxies-notice-marquee 22s linear infinite;
}

.marquee:hover .marquee-track {
  animation-play-state: paused;
}

@keyframes proxies-notice-marquee {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation: none;
  }
}
</style>
