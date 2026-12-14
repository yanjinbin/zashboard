<template>
  <div class="relative flex flex-col gap-3 text-sm">
    <div class="flex items-center justify-between gap-3 px-1">
      <span class="text-base-content/60">{{ $t('versionsCurrent') }}</span>
      <span class="font-mono">{{ currentTag }}</span>
    </div>

    <div
      v-if="error"
      class="alert alert-error alert-soft text-sm"
      role="alert"
    >
      <ExclamationTriangleIcon class="h-4 w-4 shrink-0" />
      <span>{{ $t('versionsNetwork') }}</span>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <SelectInput
        v-model="selectedTag"
        class="select-sm max-w-60"
        :aria-label="$t('versions')"
        :options="options"
        :disabled="loading || upgrading"
      />
      <span
        v-if="!loading && !options.length"
        class="text-base-content/50 text-xs"
      >
        {{ $t('versionsLatestAlready') }}
      </span>
      <button
        type="button"
        class="btn btn-primary btn-sm"
        :disabled="!canUpgrade || upgrading || loading"
        @click="upgrade"
      >
        <ArrowPathIcon
          v-if="upgrading"
          class="h-4 w-4 animate-spin"
        />
        {{ upgrading ? $t('versionsUpgrading') : $t('versionsUpgrade') }}
      </button>
      <button
        type="button"
        class="btn btn-ghost btn-sm"
        :title="$t('refresh')"
        :disabled="loading || upgrading"
        @click="refresh"
      >
        <ArrowPathIcon
          class="h-4 w-4"
          :class="{ 'animate-spin': loading }"
        />
      </button>
    </div>

    <p
      v-if="notice"
      class="text-xs"
      :class="noticeError ? 'text-error' : 'text-success'"
    >
      {{ notice }}
    </p>

    <p class="text-base-content/50 text-xs">{{ $t('versionsHint') }}</p>
  </div>
</template>

<script setup lang="ts">
import { upgradeUIWithVersion, zashboardVersion } from '@/assembly/version'
import SelectInput from '@/components/common/SelectInput.vue'
import { ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

interface GithubRelease {
  tag_name: string
  published_at: string
  prerelease: boolean
  draft: boolean
}

const RELEASES_URL =
  'https://gh-proxy.com/https://api.github.com/repos/yanjinbin/zashboard/releases?per_page=30'

const { t } = useI18n()

const releases = ref<GithubRelease[]>([])
const loading = ref(false)
const error = ref(false)
const upgrading = ref(false)
const selectedTag = ref('')
const notice = ref('')
const noticeError = ref(false)

const currentTag = computed(() => `v${zashboardVersion.value}`)

const parseVersion = (tag: string) => {
  const [major = 0, minor = 0, patch = 0] = tag
    .replace(/^v/, '')
    .split('.')
    .map((part) => Number(part) || 0)

  return [major, minor, patch] as const
}

const isNewer = (tag: string, base: string) => {
  const [a1, a2, a3] = parseVersion(tag)
  const [b1, b2, b3] = parseVersion(base)

  if (a1 !== b1) return a1 > b1
  if (a2 !== b2) return a2 > b2

  return a3 > b3
}

// Builds below this one predate the version switcher, so downgrading to them
// would remove the only way back. Every allowed target keeps the feature.
const MIN_SWITCHABLE_VERSION = 'v4.14.0'

const isAtLeast = (tag: string, base: string) => tag === base || isNewer(tag, base)

const switchableReleases = computed(() =>
  releases.value.filter(
    (release) => !release.prerelease && isAtLeast(release.tag_name, MIN_SWITCHABLE_VERSION),
  ),
)

const options = computed(() =>
  switchableReleases.value.map((release) => ({
    value: release.tag_name,
    label: `${release.tag_name}  ${dayjs(release.published_at).format('YYYY-MM-DD')}`,
  })),
)

const canUpgrade = computed(
  () => Boolean(selectedTag.value) && selectedTag.value !== currentTag.value,
)

const load = async (bustCache = false) => {
  loading.value = true

  try {
    const url = bustCache ? `${RELEASES_URL}&_t=${Date.now()}` : RELEASES_URL
    const response = await fetch(url, {
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json' },
    })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const body = (await response.json()) as GithubRelease[]

    releases.value = body.filter((release) => !release.draft)

    if (!selectedTag.value || selectedTag.value === currentTag.value) {
      selectedTag.value = switchableReleases.value[0]?.tag_name ?? ''
    }

    error.value = false
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

const refresh = () => void load(true)

const upgrade = async () => {
  if (!canUpgrade.value || upgrading.value) return

  upgrading.value = true
  notice.value = ''
  noticeError.value = false

  try {
    await upgradeUIWithVersion(selectedTag.value)

    notice.value = t('versionsUpgradeDone')
    setTimeout(() => window.location.reload(), 1500)
  } catch {
    notice.value = t('versionsUpgradeFailed')
    noticeError.value = true
  } finally {
    upgrading.value = false
  }
}

onMounted(() => void load())
</script>
