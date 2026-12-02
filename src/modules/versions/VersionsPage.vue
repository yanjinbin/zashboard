<template>
  <div
    class="h-full overflow-x-hidden overflow-y-auto"
    :style="padding"
  >
    <CtrlsBar>
      <div class="flex h-12 items-center gap-2 p-2 text-sm">
        <span class="truncate font-semibold">{{ $t('versions') }}</span>
        <span class="text-base-content/40 hidden truncate text-xs sm:inline">
          {{ $t('versionsCurrent') }} {{ currentTag }}
        </span>
        <div class="ml-auto flex shrink-0 items-center gap-1">
          <button
            class="btn btn-circle btn-ghost btn-sm"
            :class="{ 'animate-spin': loading }"
            :title="$t('refresh')"
            :disabled="loading"
            @click="refresh"
          >
            <ArrowPathIcon class="h-4 w-4" />
          </button>
        </div>
      </div>
    </CtrlsBar>

    <div class="flex flex-col gap-3 p-3">
      <section class="base-container flex flex-col gap-2 p-4">
        <p class="text-base-content/50 text-xs">{{ $t('versionsHint') }}</p>
      </section>

      <div
        v-if="error"
        class="alert alert-error alert-soft text-sm"
        role="alert"
      >
        <ExclamationTriangleIcon class="h-4 w-4 shrink-0" />
        <span>{{ $t('versionsNetwork') }}</span>
      </div>

      <div
        v-if="releases.length"
        class="flex flex-col gap-2"
      >
        <article
          v-for="release in releases"
          :key="release.tag_name"
          class="base-container flex items-center justify-between gap-3 p-4"
        >
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-mono text-sm font-semibold">{{ release.tag_name }}</span>
              <span
                v-if="release.tag_name === currentTag"
                class="badge badge-success badge-xs"
              >
                {{ $t('versionsCurrent') }}
              </span>
              <span
                v-if="release.tag_name === latestTag"
                class="badge badge-info badge-xs"
              >
                {{ $t('versionsLatest') }}
              </span>
              <span
                v-if="release.prerelease"
                class="badge badge-warning badge-xs"
              >
                {{ $t('versionsPrerelease') }}
              </span>
            </div>
            <p class="text-base-content/40 truncate text-[11px]">
              {{ formatDate(release.published_at) }} · {{ release.name || release.tag_name }}
            </p>
          </div>
          <a
            :href="downloadUrl(release.tag_name)"
            class="btn btn-sm join-item shrink-0"
            target="_blank"
            rel="noopener"
          >
            <ArrowDownTrayIcon class="h-4 w-4" />
            {{ $t('versionsDownload') }}
          </a>
        </article>
      </div>

      <div
        v-else-if="!loading"
        class="base-container text-base-content/40 p-6 text-center text-sm"
      >
        {{ $t('versionsEmpty') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import CtrlsBar from '@/components/common/CtrlsBar.vue'
import { usePaddingForViews } from '@/composables/use-padding-for-views'
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
} from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'
import { computed, onMounted, ref } from 'vue'

interface GithubRelease {
  tag_name: string
  name: string | null
  published_at: string
  prerelease: boolean
  draft: boolean
}

const RELEASES_URL = 'https://api.github.com/repos/yanjinbin/zashboard/releases?per_page=30'
const CACHE_TTL = 10 * 60 * 1000

const { padding } = usePaddingForViews()

const releases = ref<GithubRelease[]>([])
const loading = ref(false)
const error = ref(false)

const currentTag = `v${__APP_VERSION__}`

const latestTag = computed(
  () => releases.value.find((release) => !release.prerelease && !release.draft)?.tag_name ?? '',
)

let cachedAt = 0
let pending: Promise<void> | null = null

const load = async (force = false): Promise<void> => {
  if (!force && releases.value.length && Date.now() - cachedAt < CACHE_TTL) return
  if (pending) return pending

  loading.value = true

  pending = (async () => {
    try {
      const response = await fetch(RELEASES_URL, {
        headers: { Accept: 'application/vnd.github+json' },
      })

      if (!response.ok) throw new Error(`HTTP ${response.status}`)

      const body = (await response.json()) as GithubRelease[]

      releases.value = body.filter((release) => !release.draft)
      cachedAt = Date.now()
      error.value = false
    } catch {
      error.value = true
    } finally {
      loading.value = false
      pending = null
    }
  })()

  return pending
}

const refresh = () => void load(true)

const downloadUrl = (tag: string) =>
  `https://github.com/yanjinbin/zashboard/releases/download/${tag}/dist-cdn-fonts.zip`

const formatDate = (value: string) => dayjs(value).format('YYYY-MM-DD HH:mm')

onMounted(() => void load())
</script>
