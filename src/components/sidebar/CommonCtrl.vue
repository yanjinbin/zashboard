<template>
  <div class="flex flex-col gap-2 p-2 text-sm">
    <SidebarStatistics v-if="showStatisticsRows" />
    <BackendSwitch />
    <div class="flex items-center gap-2">
      <SidebarButtons />
      <BackendVersion class="min-w-0 flex-1" />
    </div>
  </div>
</template>

<script setup lang="ts">
import BackendVersion from '../common/BackendVersion.vue'
import BackendSwitch from '../settings/backend/BackendSwitch.vue'
import SidebarButtons from './SidebarButtons.vue'
import { showDownloadSpeed, showSidebarStatistics, showUploadSpeed } from '@/store/settings'
import SidebarStatistics from './SidebarStatistics.vue'
import { computed } from 'vue'

const showStatisticsRows = computed(
  () => showSidebarStatistics.value || showDownloadSpeed.value || showUploadSpeed.value,
)
</script>
