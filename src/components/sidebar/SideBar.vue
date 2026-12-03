<template>
  <div
    ref="sidebarRef"
    class="sidebar border-base-300/30 bg-base-200 text-base-content scrollbar-hidden h-full overflow-x-hidden border-r p-2 transition-[width,padding] duration-320 ease-[cubic-bezier(0.34,0.1,0.2,1)]"
    :class="isSidebarCollapsed ? 'w-18 px-0' : 'w-64'"
    @transitionend="handleTransitionEnd"
  >
    <div :class="twMerge('flex h-full flex-col gap-2', isSidebarCollapsed ? 'w-18 px-0' : 'w-60')">
      <NavMenu
        ref="navMenuRef"
        class="shrink-0"
        :items="navItems"
        :active-key="activeRouteName"
        :collapsed="isSidebarCollapsed"
      />
      <button
        v-if="!isSidebarCollapsed"
        type="button"
        class="sidebar-quick-clean flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold"
        :disabled="quickCleaning"
        @click="runQuickClean"
      >
        <BoltIcon
          class="h-4 w-4"
          :class="{ 'animate-pulse': quickCleaning }"
        />
        一键清理并平滑重载
      </button>
      <div
        v-if="!isSidebarCollapsed && noticeVisible"
        class="sidebar-notice flex min-h-0 flex-1 flex-col rounded-lg px-2 py-1"
      >
        <div class="sidebar-notice-viewport min-h-0 flex-1 overflow-hidden">
          <div class="sidebar-notice-track text-base leading-6 font-bold">
            <p class="pb-3">
              1. 电信 / 联通宽带用户：晚高峰 AI 专用节点不稳定或频繁掉线时，可切换到<span
                class="relay-name"
                >「AI 备用线路」</span
              >。落地节点与出口 IP 不变，仅增加三网优化中继作为 relay，链路更稳定。
            </p>
            <p class="pb-3">
              2. 油管组：💡
              <span class="accent">低倍率节点（0.1 / 0.01 倍）</span
              >建议白天、非晚高峰使用，晚高峰优先
              <span class="accent">移动专线CMIN2、三网优化</span>
            </p>
            <p class="pb-3">3. 建议宽带开通 IPv6，可以优化海外访问体验</p>
            <p class="pb-3">
              1. 电信 / 联通宽带用户：晚高峰 AI 专用节点不稳定或频繁掉线时，可切换到<span
                class="relay-name"
                >「AI 备用线路」</span
              >。落地节点与出口 IP 不变，仅增加三网优化中继作为 relay，链路更稳定。
            </p>
            <p class="pb-3">
              2. 油管组：💡
              <span class="accent">低倍率节点（0.1 / 0.01 倍）</span
              >建议白天、非晚高峰使用，晚高峰优先
              <span class="accent">移动专线CMIN2、三网优化</span>
            </p>
            <p class="pb-3">3. 建议宽带开通 IPv6，可以优化海外访问体验</p>
          </div>
        </div>
        <div class="text-base-content/50 flex justify-end gap-3 pt-1 text-[11px] font-normal">
          <button
            type="button"
            class="hover:text-base-content"
            @click="dismissToday"
          >
            今日不见
          </button>
          <button
            type="button"
            class="hover:text-base-content"
            @click="dismissForever"
          >
            再也不见
          </button>
        </div>
      </div>
      <template v-if="isSidebarCollapsed">
        <VerticalInfos
          v-if="
            showStatisticsWhenSidebarCollapsed &&
            (showSidebarStatistics || showDownloadSpeed || showUploadSpeed)
          "
        >
          <SidebarButtons vertical />
        </VerticalInfos>
        <SidebarButtons
          v-else
          vertical
        />
      </template>
      <template v-else>
        <div class="mt-auto flex flex-col gap-2">
          <OverviewCarousel />
          <CommonSidebar class="base-container" />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import NavMenu, { type NavMenuItem } from '@/components/common/NavMenu.vue'
import { flushDNSCache, flushFakeIP, reloadConfigs } from '@/assembly/config'
import { notifyActionPending, showNotification } from '@/helper/notification'
import { notifyRequestError } from '@/helper/request-error'
import { BoltIcon } from '@heroicons/vue/24/outline'
import CommonSidebar from '@/components/sidebar/CommonCtrl.vue'
import { ROUTE_ICON_MAP } from '@/constant'
import { renderRoutes } from '@/helper'
import { useStorage } from '@/composables/use-storage'
import {
  isSidebarCollapsed,
  showDownloadSpeed,
  showSidebarStatistics,
  showStatisticsWhenSidebarCollapsed,
  showUploadSpeed,
} from '@/store/settings'
import dayjs from 'dayjs'
import { twMerge } from 'tailwind-merge'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import OverviewCarousel from './OverviewCarousel.vue'
import SidebarButtons from './SidebarButtons.vue'
import VerticalInfos from './VerticalInfos.vue'

const emit = defineEmits<{
  transitionend: []
}>()

const { t } = useI18n()
const route = useRoute()
const sidebarRef = ref<HTMLDivElement>()
const navMenuRef = ref<InstanceType<typeof NavMenu>>()

const noticeDismissed = useStorage('config/sidebar-notice-dismissed', '')
const noticeVisible = computed(
  () =>
    noticeDismissed.value !== 'forever' && noticeDismissed.value !== dayjs().format('YYYY-MM-DD'),
)
const dismissToday = () => {
  noticeDismissed.value = dayjs().format('YYYY-MM-DD')
}
const dismissForever = () => {
  noticeDismissed.value = 'forever'
}

const quickCleaning = ref(false)
const runQuickClean = async () => {
  if (quickCleaning.value) return
  quickCleaning.value = true
  const key = notifyActionPending('oneClickClean')
  try {
    await flushDNSCache()
    await flushFakeIP()
    await reloadConfigs()
    showNotification({ key, content: 'oneClickCleanSuccess', type: 'alert-success' })
  } catch (e) {
    notifyRequestError(e, key)
  } finally {
    quickCleaning.value = false
  }
}

const activeRouteName = computed(() => (typeof route.name === 'string' ? route.name : undefined))
const navItems = computed<NavMenuItem[]>(() =>
  renderRoutes.value.map((r) => ({
    key: r,
    label: t(r),
    icon: ROUTE_ICON_MAP[r],
    to: { name: r },
  })),
)

const handleTransitionEnd = (e: TransitionEvent) => {
  if (e.target !== sidebarRef.value || e.propertyName !== 'width') return
  navMenuRef.value?.syncIndicator()
  emit('transitionend')
}
</script>

<style scoped>
.sidebar-quick-clean {
  background: color-mix(in oklab, var(--color-primary) 12%, transparent);
  color: var(--color-primary);
  transition:
    background-color 0.15s ease,
    opacity 0.15s ease;
}

.sidebar-quick-clean:hover:not(:disabled) {
  background: color-mix(in oklab, var(--color-primary) 22%, transparent);
}

.sidebar-quick-clean:disabled {
  opacity: 0.6;
}

.sidebar-notice {
  background: color-mix(in oklab, var(--color-warning) 14%, transparent);
  color: var(--color-base-content);
}

.accent {
  color: #2563eb;
  font-weight: 900;
}

.relay-name {
  color: #2563eb;
  font-family: ui-rounded, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  font-weight: 900;
  letter-spacing: 0.02em;
}

.sidebar-notice-track {
  display: flex;
  flex-direction: column;
  animation: sidebar-notice-marquee 22.5s linear infinite;
  will-change: transform;
}

@keyframes sidebar-notice-marquee {
  from {
    transform: translateY(0);
  }

  to {
    transform: translateY(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-notice-track {
    animation: none;
  }
}
</style>
