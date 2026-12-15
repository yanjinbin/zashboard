<template>
  <div class="flex h-full w-full flex-col overflow-hidden">
    <div
      class="border-base-300/60 bg-base-100/80 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b px-3 py-2 backdrop-blur-sm"
    >
      <div class="flex items-center gap-2">
        <ChartBarSquareIcon class="text-primary h-5 w-5" />
        <span class="text-sm font-semibold">{{ t('monitor') }}</span>
      </div>
      <div class="flex items-center gap-1.5">
        <template v-if="editingUrl">
          <input
            v-model="urlDraft"
            type="url"
            class="input input-xs input-bordered w-64 sm:w-80"
            :placeholder="DEFAULT_MONITOR_URL"
            @keyup.enter="saveUrl"
          />
          <button
            type="button"
            class="btn btn-xs btn-primary"
            @click="saveUrl"
          >
            {{ t('save') }}
          </button>
          <button
            type="button"
            class="btn btn-xs btn-ghost"
            @click="editingUrl = false"
          >
            {{ t('cancel') }}
          </button>
        </template>
        <button
          v-else
          type="button"
          class="btn btn-xs btn-ghost gap-1"
          :title="t('monitorUrl')"
          @click="openEditUrl"
        >
          <Cog6ToothIcon class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="btn btn-xs btn-ghost gap-1"
          :title="t('monitorRefresh')"
          @click="reloadFrame"
        >
          <ArrowPathIcon class="h-4 w-4" />
        </button>
        <a
          :href="monitorUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-xs btn-ghost gap-1"
          :title="t('monitorOpenExternal')"
        >
          <ArrowTopRightOnSquareIcon class="h-4 w-4" />
          <span class="hidden sm:inline">{{ t('monitorOpenExternal') }}</span>
        </a>
      </div>
    </div>
    <iframe
      :key="frameKey"
      :src="monitorUrl"
      class="bg-base-200 min-h-0 w-full flex-1 border-0"
      referrerpolicy="no-referrer"
      allow="clipboard-write"
    />
  </div>
</template>

<script setup lang="ts">
import { useStorage } from '@/composables/use-storage'
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  ChartBarSquareIcon,
  Cog6ToothIcon,
} from '@heroicons/vue/24/outline'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const DEFAULT_MONITOR_URL = 'https://cf-server-monitor.yanjinbin.workers.dev'

const { t } = useI18n()
const monitorUrl = useStorage('config/monitor-embed-url', DEFAULT_MONITOR_URL)
const frameKey = ref(0)
const editingUrl = ref(false)
const urlDraft = ref('')

const reloadFrame = () => {
  frameKey.value += 1
}

const openEditUrl = () => {
  urlDraft.value = monitorUrl.value
  editingUrl.value = true
}

const saveUrl = () => {
  const next = urlDraft.value.trim()
  monitorUrl.value = next || DEFAULT_MONITOR_URL
  editingUrl.value = false
  reloadFrame()
}
</script>
