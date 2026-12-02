<template>
  <div
    class="h-full overflow-x-hidden overflow-y-auto"
    :style="padding"
  >
    <CtrlsBar>
      <div class="flex h-12 items-center gap-2 p-2 text-sm">
        <span class="truncate font-semibold">{{ $t('komari') }}</span>
        <span
          v-if="updatedLabel"
          class="text-base-content/40 hidden truncate text-xs sm:inline"
        >
          {{ updatedLabel }}
        </span>
        <div class="ml-auto flex shrink-0 items-center gap-1">
          <span
            class="badge badge-xs"
            :class="komariError ? 'badge-error' : 'badge-success'"
          >
            {{ komariError ? $t('komariDisconnected') : $t('komariLive') }}
          </span>
          <button
            class="btn btn-circle btn-ghost btn-sm"
            :class="{ 'animate-spin': komariLoading }"
            :title="$t('refresh')"
            :disabled="komariLoading"
            @click="refreshKomari"
          >
            <ArrowPathIcon class="h-4 w-4" />
          </button>
          <button
            class="btn btn-circle btn-ghost btn-sm"
            :title="$t('settings')"
            @click="configOpen = !configOpen"
          >
            <Cog6ToothIcon class="h-4 w-4" />
          </button>
        </div>
      </div>
    </CtrlsBar>

    <div class="flex flex-col gap-3 p-3">
      <section
        v-if="configOpen"
        class="base-container flex flex-col gap-2 p-4"
      >
        <p class="text-base-content/50 text-xs">{{ $t('komariHint') }}</p>
        <form
          class="join w-full max-w-2xl"
          @submit.prevent="saveConfig"
        >
          <input
            v-model="baseDraft"
            class="input input-sm join-item min-w-0 flex-1 font-mono"
            :placeholder="basePlaceholder"
            autocomplete="off"
            spellcheck="false"
          />
          <button
            type="submit"
            class="btn join-item btn-sm"
            :disabled="!baseDraft.trim()"
          >
            {{ $t('save') }}
          </button>
        </form>
      </section>

      <div
        v-if="komariError"
        class="alert alert-error alert-soft text-sm"
        role="alert"
      >
        <ExclamationTriangleIcon class="h-4 w-4 shrink-0" />
        <span>{{ $t('komariNetwork') }}</span>
      </div>

      <div class="grid auto-rows-min grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <section class="base-container flex flex-col justify-between gap-2 p-4">
          <div class="text-base-content/40 text-xs tracking-wider uppercase">
            {{ $t('komariNodes') }}
          </div>
          <div class="flex items-baseline gap-1.5">
            <span class="text-3xl font-extralight tabular-nums">{{ komariOnlineCount }}</span>
            <span class="text-base-content/40 text-sm">/ {{ komariVisibleNodes.length }}</span>
          </div>
          <div class="text-base-content/30 truncate text-[11px]">
            {{ $t('komariOnlineNodes') }}
          </div>
        </section>

        <section class="base-container flex flex-col justify-between gap-2 p-4">
          <div class="text-base-content/40 text-xs tracking-wider uppercase">
            {{ $t('komariTrafficNow') }}
          </div>
          <div class="flex flex-col gap-1">
            <div class="flex items-baseline justify-between gap-2">
              <span class="text-base-content/50 text-[11px]">↓</span>
              <span class="text-lg font-extralight tabular-nums">{{ downSpeedLabel }}</span>
            </div>
            <div class="flex items-baseline justify-between gap-2">
              <span class="text-base-content/50 text-[11px]">↑</span>
              <span class="text-lg font-extralight tabular-nums">{{ upSpeedLabel }}</span>
            </div>
          </div>
        </section>

        <section class="base-container flex flex-col justify-between gap-2 p-4 sm:col-span-2">
          <div class="flex items-center justify-between">
            <div class="text-base-content/40 text-xs tracking-wider uppercase">
              {{ hasCycleTraffic ? $t('komariTrafficCycle') : $t('komariTrafficTotal') }}
            </div>
            <div
              v-if="hasCycleTraffic"
              class="text-base-content/40 text-xs tabular-nums"
            >
              {{ cyclePercentage }}%
            </div>
          </div>

          <template v-if="hasCycleTraffic">
            <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span class="text-3xl font-extralight tabular-nums">
                {{ prettyBytesHelper(vpsTaxiTotals.total) }}
              </span>
              <span class="text-base-content/40 text-sm">
                / {{ prettyBytesHelper(vpsTaxiTotals.quota) }}
              </span>
              <span class="text-base-content/30 ml-auto text-[11px] tabular-nums">
                {{ $t('komariTrafficRemaining', { value: prettyBytesHelper(cycleRemaining) }) }}
              </span>
            </div>
            <progress
              class="progress h-2 w-full"
              :class="progressClass(cyclePercentage)"
              :value="cyclePercentage"
              max="100"
            ></progress>
            <div
              class="text-base-content/30 flex flex-wrap items-center justify-between gap-1 text-[11px]"
            >
              <span>
                ↓ {{ $t('komariIncoming') }} {{ prettyBytesHelper(vpsTaxiTotals.incoming) }} · ↑
                {{ $t('komariOutgoing') }} {{ prettyBytesHelper(vpsTaxiTotals.outgoing) }}
              </span>
              <span>{{ $t('komariTrafficReset', { time: resetLabel }) }}</span>
            </div>
          </template>

          <template v-else>
            <div class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span class="text-3xl font-extralight tabular-nums">
                {{ prettyBytesHelper(komariTotalTraffic.total) }}
              </span>
              <span class="text-base-content/30 ml-auto text-[11px] tabular-nums">
                ↓ {{ prettyBytesHelper(komariTotalTraffic.down) }} · ↑
                {{ prettyBytesHelper(komariTotalTraffic.up) }}
              </span>
            </div>
            <div class="text-base-content/30 truncate text-[11px]">
              {{ $t('komariUpdatedAt', { time: updatedTimeLabel }) }}
            </div>
          </template>
        </section>
      </div>

      <div
        v-if="komariVisibleNodes.length"
        class="grid auto-rows-min grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
      >
        <article
          v-for="node in komariVisibleNodes"
          :key="node.uuid"
          class="base-container flex flex-col gap-3 p-4"
        >
          <header class="flex items-start justify-between gap-3">
            <div class="min-w-0">
              <h3 class="flex items-center gap-2 text-sm font-semibold">
                <span class="truncate">{{ node.name }}</span>
                <span
                  v-if="node.region"
                  class="text-base-content/40 shrink-0 text-xs"
                >
                  {{ node.region }}
                </span>
              </h3>
              <p class="text-base-content/40 truncate text-[11px]">
                {{ node.os }} · {{ node.arch }} · {{ node.virtualization }}
              </p>
            </div>
            <span
              class="badge badge-xs shrink-0"
              :class="isOnline(node.uuid) ? 'badge-success' : 'badge-ghost'"
            >
              {{ isOnline(node.uuid) ? $t('online') : $t('offline') }}
            </span>
          </header>

          <template v-if="liveOf(node.uuid)">
            <div class="flex flex-col gap-2">
              <div class="flex flex-col gap-1">
                <div class="flex items-center justify-between text-[11px]">
                  <span class="text-base-content/50">{{ $t('komariCpu') }}</span>
                  <span class="tabular-nums">{{ percentage(liveOf(node.uuid)!.cpu.usage) }}%</span>
                </div>
                <progress
                  class="progress h-1.5 w-full"
                  :class="progressClass(liveOf(node.uuid)!.cpu.usage)"
                  :value="liveOf(node.uuid)!.cpu.usage"
                  max="100"
                ></progress>
              </div>

              <div class="flex flex-col gap-1">
                <div class="flex items-center justify-between text-[11px]">
                  <span class="text-base-content/50">{{ $t('komariMemory') }}</span>
                  <span class="text-base-content/40 tabular-nums">
                    {{ prettyBytesHelper(liveOf(node.uuid)!.ram.used) }} /
                    {{ prettyBytesHelper(liveOf(node.uuid)!.ram.total) }}
                  </span>
                </div>
                <progress
                  class="progress h-1.5 w-full"
                  :class="progressClass(usageOf(liveOf(node.uuid)!.ram))"
                  :value="usageOf(liveOf(node.uuid)!.ram)"
                  max="100"
                ></progress>
              </div>

              <div class="flex flex-col gap-1">
                <div class="flex items-center justify-between text-[11px]">
                  <span class="text-base-content/50">{{ $t('komariDisk') }}</span>
                  <span class="text-base-content/40 tabular-nums">
                    {{ prettyBytesHelper(liveOf(node.uuid)!.disk.used) }} /
                    {{ prettyBytesHelper(liveOf(node.uuid)!.disk.total) }}
                  </span>
                </div>
                <progress
                  class="progress h-1.5 w-full"
                  :class="progressClass(usageOf(liveOf(node.uuid)!.disk))"
                  :value="usageOf(liveOf(node.uuid)!.disk)"
                  max="100"
                ></progress>
              </div>
            </div>

            <div class="flex items-center justify-between text-[11px]">
              <span class="text-base-content/40">
                {{ $t('komariLoad') }}
                {{ liveOf(node.uuid)!.load.load1.toFixed(2) }}
              </span>
              <span class="text-base-content/40 tabular-nums">
                ↓ {{ prettySpeedHelper(liveOf(node.uuid)!.network.down) }}/s · ↑
                {{ prettySpeedHelper(liveOf(node.uuid)!.network.up) }}/s
              </span>
            </div>

            <div
              class="border-base-300/40 text-base-content/30 flex items-center justify-between border-t pt-2 text-[11px]"
            >
              <span
                >{{ $t('komariUptime') }} {{ prettyUptimeHelper(liveOf(node.uuid)!.uptime) }}</span
              >
              <span class="tabular-nums">
                <template v-if="cycleBandwidthOf(node)">
                  {{ prettyBytesHelper(cycleBandwidthOf(node)!.total_bytes) }} /
                  {{ prettyBytesHelper(cycleQuotaOf(node)) }}
                </template>
                <template v-else>
                  {{
                    prettyBytesHelper(
                      liveOf(node.uuid)!.network.totalDown + liveOf(node.uuid)!.network.totalUp,
                    )
                  }}
                </template>
              </span>
            </div>
          </template>

          <div
            v-else
            class="text-base-content/40 text-xs"
          >
            {{ $t('komariNoData') }}
          </div>
        </article>
      </div>

      <div
        v-else-if="!komariLoading"
        class="base-container text-base-content/40 p-6 text-center text-sm"
      >
        {{ $t('komariNoNodes') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import CtrlsBar from '@/components/common/CtrlsBar.vue'
import { usePaddingForViews } from '@/composables/use-padding-for-views'
import { prettyBytesHelper, prettySpeedHelper, prettyUptimeHelper } from '@/helper/utils'
import type { KomariLive, KomariNode } from '@/modules/komari/api'
import {
  komariError,
  komariLoading,
  komariLive,
  komariOnlineCount,
  komariOnlineSet,
  komariTotalTraffic,
  komariTrafficRate,
  komariUpdatedAt,
  komariVisibleNodes,
  refreshKomari,
  startKomari,
  stopKomari,
} from '@/modules/komari/state'
import { komariApiBase } from '@/modules/komari/store'
import type { VpsTaxiBandwidth } from '@/modules/vps-taxi/api'
import {
  refreshVpsTaxi,
  vpsTaxiBandwidthOf,
  vpsTaxiInstances,
  vpsTaxiPeriod,
  vpsTaxiTotals,
} from '@/modules/vps-taxi/state'
import { ArrowPathIcon, Cog6ToothIcon, ExclamationTriangleIcon } from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const { padding } = usePaddingForViews()

const configOpen = ref(false)
const baseDraft = ref(komariApiBase.value)
const basePlaceholder = 'https://121.41.102.247'

const updatedLabel = computed(() => {
  if (!komariUpdatedAt.value) return ''

  return t('komariUpdatedAt', { time: dayjs(komariUpdatedAt.value).format('HH:mm:ss') })
})

const updatedTimeLabel = computed(() =>
  komariUpdatedAt.value ? dayjs(komariUpdatedAt.value).format('HH:mm:ss') : '-',
)

const downSpeedLabel = computed(() => `${prettySpeedHelper(komariTrafficRate.value.down)}/s`)
const upSpeedLabel = computed(() => `${prettySpeedHelper(komariTrafficRate.value.up)}/s`)

const liveOf = (uuid: string): KomariLive | null => komariLive.value[uuid] ?? null
const isOnline = (uuid: string) => komariOnlineSet.value.has(uuid)

const usageOf = (section: { used: number; total: number }) =>
  section.total > 0 ? Number(((section.used / section.total) * 100).toFixed(1)) : 0

const percentage = (value: number) => Number(value.toFixed(1))

const progressClass = (value: number) => {
  if (value >= 90) return 'progress-error'
  if (value >= 70) return 'progress-warning'

  return 'progress-success'
}

const saveConfig = () => {
  komariApiBase.value = baseDraft.value.trim()
  configOpen.value = false
}

// The VPS provider counts traffic per billing cycle, while the agent only
// reports lifetime interface counters. Prefer the provider figures when the
// vps-taxi endpoint is configured.
const hasCycleTraffic = computed(() => vpsTaxiTotals.value.quota > 0)

const cyclePercentage = computed(() => {
  if (!hasCycleTraffic.value) return 0

  return Number(((vpsTaxiTotals.value.total / vpsTaxiTotals.value.quota) * 100).toFixed(1))
})

const cycleRemaining = computed(() =>
  Math.max(0, vpsTaxiTotals.value.quota - vpsTaxiTotals.value.total),
)

const formatInZone = (iso: string, timeZone: string) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timeZone || 'UTC',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date(iso))

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ''

  return `${value('month')}-${value('day')} ${value('hour')}:${value('minute')}`
}

const resetLabel = computed(() => {
  const period = vpsTaxiPeriod.value

  return period ? formatInZone(period.period_end, period.timezone) : '-'
})

const cycleBandwidthOf = (node: KomariNode): VpsTaxiBandwidth | null => {
  const instances = vpsTaxiInstances.value

  const matched =
    instances.find((instance) => instance.label.toLowerCase() === node.name.toLowerCase()) ??
    (instances.length === 1 ? instances[0] : null)

  return matched ? vpsTaxiBandwidthOf(matched.id) : null
}

const cycleQuotaOf = (node: KomariNode) => {
  const bandwidth = cycleBandwidthOf(node)

  if (!bandwidth) return 0

  return bandwidth.quota_bytes + bandwidth.quota_purchased_bytes
}

onMounted(() => {
  startKomari()
  void refreshVpsTaxi()
})
onBeforeUnmount(stopKomari)
</script>
