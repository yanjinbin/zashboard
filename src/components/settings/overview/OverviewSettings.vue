<template>
  <div class="text-sm">
    <template v-if="hasVisibleCardsLayout">
      <div class="settings-section-label">{{ $t('settingsSectionCardsLayout') }}</div>
      <div class="settings-grid">
        <OverviewCard v-if="!splitOverviewPage" />
        <SettingItem :setting-key="k.splitOverviewPage">
          <div class="setting-item-label">{{ $t('splitOverviewPage') }}</div>
          <input
            v-model="splitOverviewPage"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
        <SettingItem :setting-key="k.showOverviewStatistics">
          <div class="setting-item-label">{{ $t('showOverviewStatistics') }}</div>
          <input
            v-model="showOverviewStatistics"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
      </div>
    </template>

    <template v-if="hasVisibleStartupChecks">
      <div class="settings-section-label">{{ $t('settingsSectionStartupChecks') }}</div>
      <div class="settings-grid">
        <SettingItem :setting-key="k.autoIPCheckWhenStart">
          <div class="setting-item-label">{{ $t('autoIPCheckWhenStart') }}</div>
          <input
            v-model="autoIPCheck"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
        <SettingItem :setting-key="k.autoConnectionCheckWhenStart">
          <div class="setting-item-label">{{ $t('autoConnectionCheckWhenStart') }}</div>
          <input
            v-model="autoConnectionCheck"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
      </div>
    </template>

    <template v-if="hasVisibleDesktopSidebar">
      <div class="settings-section-label">{{ $t('settingsSectionDesktopSidebar') }}</div>
      <div class="settings-grid">
        <SettingItem
          :setting-key="k.showSidebarStatistics"
          :when="!isMiddleScreen"
        >
          <div class="setting-item-label">{{ $t('showSidebarStatistics') }}</div>
          <input
            v-model="showSidebarStatistics"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
        <SettingItem
          :setting-key="k.showDownloadSpeed"
          :when="!isMiddleScreen"
        >
          <div class="setting-item-label">{{ $t('showDownloadSpeed') }}</div>
          <input
            v-model="showDownloadSpeed"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
        <SettingItem
          :setting-key="k.showUploadSpeed"
          :when="!isMiddleScreen"
        >
          <div class="setting-item-label">{{ $t('showUploadSpeed') }}</div>
          <input
            v-model="showUploadSpeed"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
        <SettingItem
          :setting-key="k.showStatisticsWhenSidebarCollapsed"
          :when="!isMiddleScreen"
        >
          <div class="setting-item-label">{{ $t('showStatisticsWhenSidebarCollapsed') }}</div>
          <input
            v-model="showStatisticsWhenSidebarCollapsed"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
        <SettingItem
          :setting-key="k.numberOfChartsInSidebar"
          :when="!isMiddleScreen"
        >
          <div class="setting-item-label">{{ $t('numberOfChartsInSidebar') }}</div>
          <SelectInput
            v-model="numberOfChartsInSidebar"
            class="select select-sm min-w-24"
            :options="[0, 1, 2, 3].map((value) => ({ value, label: String(value) }))"
          />
        </SettingItem>
        <SettingItem :setting-key="k.hideShliiInSidebar">
          <div class="setting-item-label">{{ $t('hideShliiInSidebar') }}</div>
          <input
            v-model="hideShliiInSidebar"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
        <SettingItem :setting-key="k.hideVpsTaxiInSidebar">
          <div class="setting-item-label">{{ $t('hideVpsTaxiInSidebar') }}</div>
          <input
            v-model="hideVpsTaxiInSidebar"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
        <SettingItem :setting-key="k.hideMonitorInSidebar">
          <div class="setting-item-label">{{ $t('hideMonitorInSidebar') }}</div>
          <input
            v-model="hideMonitorInSidebar"
            class="toggle"
            type="checkbox"
          />
        </SettingItem>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import SelectInput from '@/components/common/SelectInput.vue'
import SettingItem from '@/components/settings/SettingItem.vue'
import { useIsSettingVisible } from '@/composables/use-setting-visibility'
import { OVERVIEW_ITEM_KEYS } from '@/config/settings-items'
import { OVERVIEW_CARD } from '@/constant'
import { isMiddleScreen } from '@/helper/utils'
import {
  autoConnectionCheck,
  autoIPCheck,
  hideMonitorInSidebar,
  hideShliiInSidebar,
  hideVpsTaxiInSidebar,
  numberOfChartsInSidebar,
  overviewCardOrder,
  showDownloadSpeed,
  showSidebarStatistics,
  showStatisticsWhenSidebarCollapsed,
  showUploadSpeed,
  splitOverviewPage,
} from '@/store/settings'
import { computed } from 'vue'
import OverviewCard from './OverviewCard.vue'

const k = OVERVIEW_ITEM_KEYS
const isVisibleSplitOverview = useIsSettingVisible(k.splitOverviewPage)
const isVisibleOverviewStatistics = useIsSettingVisible(k.showOverviewStatistics)
const isVisibleIPCheck = useIsSettingVisible(k.autoIPCheckWhenStart)
const isVisibleConnectionCheck = useIsSettingVisible(k.autoConnectionCheckWhenStart)
const isVisibleSidebarStatistics = useIsSettingVisible(k.showStatisticsWhenSidebarCollapsed)
const isVisibleSidebarCharts = useIsSettingVisible(k.numberOfChartsInSidebar)
const isVisibleHideShlii = useIsSettingVisible(k.hideShliiInSidebar)
const isVisibleHideVpsTaxi = useIsSettingVisible(k.hideVpsTaxiInSidebar)
const isVisibleHideMonitor = useIsSettingVisible(k.hideMonitorInSidebar)

const showOverviewStatistics = computed({
  get: () =>
    overviewCardOrder.value.find((card) => card.card === OVERVIEW_CARD.ChartsCard)?.visible ?? true,
  set: (visible: boolean) => {
    overviewCardOrder.value = overviewCardOrder.value.map((card) =>
      card.card === OVERVIEW_CARD.ChartsCard ? { ...card, visible } : card,
    )
  },
})

const hasVisibleCardsLayout = computed(
  () =>
    isVisibleSplitOverview.value || isVisibleOverviewStatistics.value || !splitOverviewPage.value,
)
const hasVisibleStartupChecks = computed(
  () => isVisibleIPCheck.value || isVisibleConnectionCheck.value,
)
const hasVisibleDesktopSidebar = computed(
  () =>
    (!isMiddleScreen.value && (isVisibleSidebarStatistics.value || isVisibleSidebarCharts.value)) ||
    isVisibleHideShlii.value ||
    isVisibleHideVpsTaxi.value ||
    isVisibleHideMonitor.value,
)
</script>
