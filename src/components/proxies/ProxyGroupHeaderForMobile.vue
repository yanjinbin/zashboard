<template>
  <div class="relative flex h-18 shrink-0 flex-col justify-between">
    <div
      class="text-md flex items-center gap-1"
      :class="proxyGroup.icon && 'pr-10'"
      @mouseenter="showGroupTip($event)"
    >
      <span class="truncate">{{ proxyGroup.name }}</span>
      <button
        v-if="groupTip"
        type="button"
        class="text-base-content/50 hover:text-base-content inline-flex shrink-0 items-center"
        :aria-label="groupTip"
        @click.stop="showGroupTip($event, true)"
      >
        <InformationCircleIcon
          class="size-4"
          aria-hidden="true"
        />
      </button>
    </div>
    <div
      class="text-base-content/40 flex min-w-0 items-center gap-2 truncate text-[11px]"
      :class="proxyGroup.icon && 'pr-12'"
    >
      <span class="shrink-0 tracking-wider whitespace-nowrap uppercase tabular-nums">
        {{ proxyGroup.type }} · {{ proxiesCount }}
      </span>
      <ProxyGroupFilter
        v-if="displayContent"
        :group-name="name"
      />
    </div>
    <div class="flex items-center">
      <div class="flex flex-1 items-center gap-1 truncate">
        <VisibilityToggle
          v-if="manageHiddenGroup"
          :hidden="hiddenGroup"
          class="z-10"
          @mouseenter="showVisibilityTip"
          @toggle="handlerGroupToggle"
        />
        <ProxyGroupNow
          :name="proxyGroup.name"
          :mobile="true"
        />
      </div>
      <div
        v-if="!twoColumnProxyGroup || displayContent"
        class="text-base-content/40 mr-2 min-w-12 shrink-0 text-right text-xs tabular-nums"
      >
        {{ prettyBytesHelper(downloadTotal) }}/s
      </div>
      <LatencyTag
        :class="twMerge('bg-base-200/40 hover:bg-base-200/70 z-10')"
        :loading="isLatencyTesting"
        :name="proxyGroup.now"
        :group-name="proxyGroup.name"
        @click.stop="emit('latency-test')"
      />
    </div>
    <ProxyIcon
      v-if="proxyGroup?.icon"
      :icon="proxyGroup.icon"
      :size="40"
      :margin="0"
      class="absolute top-0 right-0"
    />
  </div>
</template>

<script setup lang="ts">
import { hiddenGroupMap } from '@/store/proxies'
import { useKeyboardShortcuts } from '@/composables/use-keyboard'
import { KEYBOARD_SHORTCUT_ACTION } from '@/helper/keyboard'
import { getDownloadSpeedByProxyGroup } from '@/helper/proxy-group-traffic'
import { isHiddenGroup } from '@/helper'
import { proxyMap } from '@/assembly/proxies'
import { useTooltip } from '@/composables/use-tooltip'
import { buildProxyTipContent, getProxyGroupTip } from '@/config/proxy-group-tips'
import { prettyBytesHelper } from '@/helper/utils'
import { manageHiddenGroup, twoColumnProxyGroup } from '@/store/settings'
import { InformationCircleIcon } from '@heroicons/vue/24/outline'
import { twMerge } from 'tailwind-merge'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import VisibilityToggle from '../common/VisibilityToggle.vue'
import LatencyTag from './LatencyTag.vue'
import ProxyGroupFilter from './ProxyGroupFilter.vue'
import ProxyGroupNow from './ProxyGroupNow.vue'
import ProxyIcon from './ProxyIcon.vue'

const props = defineProps<{
  name: string
  proxiesCount: string
  isLatencyTesting: boolean
  displayContent: boolean
}>()

const emit = defineEmits<{
  'latency-test': []
}>()

const { t } = useI18n()
const { getShortcutKey } = useKeyboardShortcuts()
const { showTip } = useTooltip()
const proxyGroup = computed(() => proxyMap.value[props.name])
const groupTip = computed(() => getProxyGroupTip(props.name))

const showGroupTip = (e: Event, immediate = false) => {
  if (!groupTip.value) return

  showTip(e, buildProxyTipContent(groupTip.value), {
    delay: immediate ? [0, 0] : [200, 0],
    trigger: immediate ? 'click' : 'mouseenter',
    touch: ['hold', 500],
    maxWidth: 260,
  })
}

const downloadTotal = computed(() => getDownloadSpeedByProxyGroup(props.name))

const hiddenGroup = computed({
  get: () => Boolean(isHiddenGroup(props.name)),
  set: (value: boolean) => {
    hiddenGroupMap.value[props.name] = value
  },
})

const visibilityToggleTip = computed(() => {
  const title = t(hiddenGroup.value ? 'showProxyGroup' : 'hideProxyGroup')
  const shortcut = getShortcutKey(KEYBOARD_SHORTCUT_ACTION.TOGGLE_MANAGE_HIDDEN_GROUP)

  return shortcut ? `${title}\n${t('manageHiddenGroupShortcutTip', { shortcut })}` : title
})

const showVisibilityTip = (e: Event) => {
  showTip(e, visibilityToggleTip.value, {
    delay: [500, 0],
    trigger: 'mouseenter',
    touch: ['hold', 500],
  })
}

const handlerGroupToggle = () => {
  hiddenGroup.value = !hiddenGroup.value
}
</script>
