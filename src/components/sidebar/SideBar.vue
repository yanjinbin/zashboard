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
        class="sidebar-quick-clean flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold"
        :class="{ 'is-running': quickCleaning, 'is-done': quickCleanDone }"
        :disabled="quickCleaning || !quickCleanAvailable"
        @mouseenter="showQuickCleanTip"
        @click="runQuickClean"
      >
        <CheckIcon
          v-if="quickCleanDone"
          class="h-4 w-4"
        />
        <BoltIcon
          v-else
          class="h-4 w-4"
          :class="{ 'animate-pulse': quickCleaning }"
        />
        {{ quickCleanDone ? t('oneClickCleanSuccessShort') : t('oneClickClean') }}
      </button>
      <button
        v-if="!isSidebarCollapsed"
        type="button"
        class="sidebar-quick-clean flex w-full shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold"
        :class="{ 'is-running': quickResetting, 'is-done': quickResetDone }"
        :disabled="quickResetting || !quickResetAvailable"
        @mouseenter="showQuickResetTip"
        @click="runQuickReset"
      >
        <CheckIcon
          v-if="quickResetDone"
          class="h-4 w-4"
        />
        <ArrowUturnLeftIcon
          v-else
          class="h-4 w-4"
          :class="{ 'animate-pulse': quickResetting }"
        />
        {{ quickResetDone ? t('resetProxyGroupsSuccessShort') : t('resetProxyGroups') }}
      </button>
      <div
        v-if="!isSidebarCollapsed && noticeVisible"
        class="sidebar-notice flex min-h-0 flex-1 flex-col rounded-lg px-2 py-1"
      >
        <div class="sidebar-notice-viewport min-h-0 flex-1 overflow-hidden">
          <div class="sidebar-notice-track text-base leading-6 font-bold">
            <template
              v-for="copy in 2"
              :key="copy"
            >
              <p class="pb-3">
                1. 默认配置：各策略组默认选中的<span class="accent">第一个选项</span
                >即是最优化配置，一般无需手动切换。
              </p>
              <p class="pb-3">
                2. 📺 油管组：默认选<span class="accent">「🚀 港新日高可用」</span>（v6vps-hk-cmin2
                优先，自动容灾回退 Taxi-东京软银 / Skyline /
                机场）；晚高峰(6点～11点)也可直接锁定<span class="accent"
                  >「🇭🇰 v6vps-hk-cmin2-移动顶尖」</span
                >或<span class="accent">「🇯🇵 Taxi-东京软银」</span>。
              </p>
              <p class="pb-3">
                3. 电信 / 联通宽带用户：晚高峰(6点～11点) AI
                专用节点不稳定或频繁掉线时，可切换到<span class="relay-name"
                  >「🛟 AI稳定逃生通道」</span
                >。落地节点与出口 IP 不变，经「🚀 港新日高可用」中继转发，链路更稳定。
              </p>
              <p class="pb-3">
                4. 宽带与 IPv6：本订阅已针对<span class="accent">移动宽带</span
                >优化线路；建议宽带开通 <span class="accent">IPv6</span>，可启用<span class="accent"
                  >「🇭🇰 v6vps-hk-cmin2-移动顶尖」</span
                >等 IPv6 专线节点并优化海外访问体验；移动端（iOS / Android）会自动优先<span
                  class="accent"
                  >「🇭🇰 CMIN2移动专线-IPV4」</span
                >。
              </p>
              <p class="rainbow-text pb-3">
                5. 一顿午饭钱 30 元（20 元三网优化 vps.taxi + 10
                元移动快乐机），实现晚高峰(6点～11点) AI 无惧断网封锁冲击、YouTube 4K
                无缓冲；移动特别友好，电信联通也很♪٩(´ω`)و♪快乐。
              </p>
            </template>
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
        <div class="mt-auto flex shrink-0 flex-col gap-2">
          <OverviewCarousel />
          <CommonSidebar class="base-container" />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import NavMenu, { type NavMenuItem } from '@/components/common/NavMenu.vue'
import { useTooltip } from '@/composables/use-tooltip'
import { buildProxyTipContent } from '@/config/proxy-group-tips'
import { backendActions } from '@/helper/backend-actions'
import { BACKEND_ITEM_KEYS } from '@/config/settings-items'
import { ArrowUturnLeftIcon, BoltIcon, CheckIcon } from '@heroicons/vue/24/outline'
import CommonSidebar from '@/components/sidebar/CommonCtrl.vue'
import { ROUTE_ICON_MAP, ROUTE_NAME } from '@/constant'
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
import { computed, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import OverviewCarousel from './OverviewCarousel.vue'
import SidebarButtons from './SidebarButtons.vue'
import VerticalInfos from './VerticalInfos.vue'

const emit = defineEmits<{
  transitionend: []
}>()

const { t } = useI18n()
const { showTip } = useTooltip()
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

const quickCleanDone = ref(false)
const quickCleanDoneTimer = ref<ReturnType<typeof setTimeout>>()
const quickCleanAction = computed(() =>
  backendActions.value.find((action) => action.key === BACKEND_ITEM_KEYS.oneClickClean),
)
const quickCleaning = computed(() => quickCleanAction.value?.running === true)
const quickCleanAvailable = computed(() => !!quickCleanAction.value)
const quickCleanDisabledHint = computed(() =>
  quickCleanAvailable.value ? '' : t('oneClickCleanUnavailable'),
)

const QUICK_CLEAN_TIP =
  '功能：清理 DNS / FakeIP 缓存并平滑重载配置。\n适用：外网、YouTube、Google 或 OpenAI / Claude / Gemini / Antigravity 等 AI 服务突然异常时一键恢复。\n注意：若 Chrome 仍无法访问，请完全退出浏览器后重进。'

const showQuickCleanTip = (e: Event) => {
  const tip = quickCleanDisabledHint.value || QUICK_CLEAN_TIP
  showTip(e, buildProxyTipContent(tip), {
    placement: 'right',
    delay: [250, 0],
    maxWidth: 280,
  })
}

const runQuickClean = async () => {
  const action = quickCleanAction.value
  if (!action || quickCleaning.value) return
  clearTimeout(quickCleanDoneTimer.value)
  quickCleanDone.value = false
  action.run()
  // `run()` resolves the request internally; wait for the shared running flag to settle.
  const startedAt = Date.now()
  await new Promise<void>((resolve) => {
    const tick = () => {
      const stillRunning = backendActions.value.find(
        (a) => a.key === BACKEND_ITEM_KEYS.oneClickClean,
      )?.running
      // Give `run()` a frame to flip the flag before watching it fall back to false.
      if (stillRunning || Date.now() - startedAt < 300) {
        setTimeout(tick, 120)
        return
      }
      resolve()
    }
    setTimeout(tick, 120)
  })
  quickCleanDone.value = true
  quickCleanDoneTimer.value = setTimeout(() => (quickCleanDone.value = false), 2000)
}

const quickResetDone = ref(false)
const quickResetDoneTimer = ref<ReturnType<typeof setTimeout>>()
const quickResetAction = computed(() =>
  backendActions.value.find((action) => action.key === BACKEND_ITEM_KEYS.resetProxyGroups),
)
const quickResetting = computed(() => quickResetAction.value?.running === true)
const quickResetAvailable = computed(() => !!quickResetAction.value)
const quickResetDisabledHint = computed(() =>
  quickResetAvailable.value ? '' : t('resetProxyGroupsUnavailable'),
)

const QUICK_RESET_TIP =
  '功能：将所有策略组一键重置为默认第 1 个选项，并清除手动固定节点。\n适用：手动切过多个策略组后想快速恢复默认最优配置。'

const showQuickResetTip = (e: Event) => {
  const tip = quickResetDisabledHint.value || QUICK_RESET_TIP
  showTip(e, buildProxyTipContent(tip), {
    placement: 'right',
    delay: [250, 0],
    maxWidth: 280,
  })
}

const runQuickReset = async () => {
  const action = quickResetAction.value
  if (!action || quickResetting.value) return
  clearTimeout(quickResetDoneTimer.value)
  quickResetDone.value = false
  action.run()
  const startedAt = Date.now()
  await new Promise<void>((resolve) => {
    const tick = () => {
      const stillRunning = backendActions.value.find(
        (a) => a.key === BACKEND_ITEM_KEYS.resetProxyGroups,
      )?.running
      if (stillRunning || Date.now() - startedAt < 300) {
        setTimeout(tick, 120)
        return
      }
      resolve()
    }
    setTimeout(tick, 120)
  })
  quickResetDone.value = true
  quickResetDoneTimer.value = setTimeout(() => (quickResetDone.value = false), 2000)
}

onBeforeUnmount(() => {
  clearTimeout(quickCleanDoneTimer.value)
  clearTimeout(quickResetDoneTimer.value)
})

const SIDEBAR_NAV_TIPS: Partial<Record<ROUTE_NAME, string>> = {
  [ROUTE_NAME.overview]: '实时网速、流量统计、节点连通性与出口 IP 检测',
  [ROUTE_NAME.proxies]: '切换各策略组节点、测速与查看线路状态',
  [ROUTE_NAME.connections]: '查看和筛选实时与历史网络连接，定位流量去向',
  [ROUTE_NAME.logs]: '实时查看内核运行日志，排查分流与连通问题',
  [ROUTE_NAME.rules]: '查看分流规则与规则集命中次数，核对域名匹配',
  [ROUTE_NAME.shlii]: '查看 Shlii 自建实例状态、已用流量与到期时间',
  [ROUTE_NAME.vpsTaxi]: '查看 VPS.Taxi 美西主力机本周期流量、每日明细与续费时间',
  [ROUTE_NAME.monitor]: '查看自建服务器实时监控、三网延迟与流量探针',
  [ROUTE_NAME.settings]: '配置面板外观、内核参数、后端切换与版本升级',
}

const activeRouteName = computed(() => (typeof route.name === 'string' ? route.name : undefined))
const navItems = computed<NavMenuItem[]>(() =>
  renderRoutes.value.map((r) => ({
    key: r,
    label: t(r),
    icon: ROUTE_ICON_MAP[r],
    to: { name: r },
    tip: SIDEBAR_NAV_TIPS[r],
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

.rainbow-text {
  background: linear-gradient(90deg, #ec4899, #f59e0b, #10b981, #3b82f6, #8b5cf6);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-weight: 900;
}

.sidebar-notice-track {
  display: flex;
  flex-direction: column;
  animation: sidebar-notice-marquee 34s linear infinite;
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
