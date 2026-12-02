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

const RELEASES_URL = 'https://api.github.com/repos/yanjinbin/zashboard/releases?per_page=30'

const { t } = useI18n()

const releases = ref<GithubRelease[]>([])
const loading = ref(false)
const error = ref(false)
const upgrading = ref(false)
const selectedTag = ref('')
const notice = ref('')
const noticeError = ref(false)

const currentTag = computed(() => `v${zashboardVersion.value}`)

const options = computed(() =>
  releases.value.map((release) => ({
    value: release.tag_name,
    label: `${release.tag_name}  ${dayjs(release.published_at).format('YYYY-MM-DD')}`,
  })),
)

const canUpgrade = computed(
  () => Boolean(selectedTag.value) && selectedTag.value !== currentTag.value,
)

const load = async () => {
  loading.value = true

  try {
    const response = await fetch(RELEASES_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    })

    if (!response.ok) throw new Error(`HTTP ${response.status}`)

    const body = (await response.json()) as GithubRelease[]

    releases.value = body.filter((release) => !release.draft)

    if (!selectedTag.value) {
      const latest = releases.value.find((release) => !release.prerelease)

      selectedTag.value = latest?.tag_name ?? currentTag.value
    }

    error.value = false
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

const refresh = () => void load()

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
