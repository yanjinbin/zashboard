<template>
  <Transition name="speed-tag">
    <div
      v-if="speed > 0"
      class="speed-tag bg-base-100 text-base-content/70 h-5 shrink-0 rounded-xl px-1.5 text-xs tabular-nums"
    >
      {{ label }}/s
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { getDownloadSpeedByProxy } from '@/helper/proxy-group-traffic'
import { prettyBytesHelper } from '@/helper/utils'
import { computed } from 'vue'

const props = defineProps<{
  name: string
}>()

const speed = computed(() => getDownloadSpeedByProxy(props.name))
const label = computed(() => prettyBytesHelper(speed.value, { maximumFractionDigits: 1 }))
</script>

<style scoped>
.speed-tag-enter-active,
.speed-tag-leave-active {
  transition: opacity 0.2s ease;
}

.speed-tag-enter-from,
.speed-tag-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .speed-tag-enter-active,
  .speed-tag-leave-active {
    transition: none;
  }
}
</style>
