import {
  fetchKomariNodes,
  komariWebSocketUrl,
  type KomariLive,
  type KomariNode,
} from '@/modules/komari/api'
import { komariApiBase } from '@/modules/komari/store'
import { computed, ref, watch } from 'vue'

const RECONNECT_DELAY = 5_000

interface KomariSocketPayload {
  status?: string
  data?: {
    online?: string[]
    data?: Record<string, KomariLive>
  }
}

export const komariNodes = ref<KomariNode[]>([])
export const komariLive = ref<Record<string, KomariLive>>({})
export const komariOnline = ref<string[]>([])
export const komariLoading = ref(false)
export const komariError = ref<string | null>(null)
export const komariUpdatedAt = ref<number | null>(null)

export const komariOnlineSet = computed(() => new Set(komariOnline.value))

export const komariVisibleNodes = computed(() => komariNodes.value.filter((node) => !node.hidden))

export const komariOnlineCount = computed(
  () => komariVisibleNodes.value.filter((node) => komariOnlineSet.value.has(node.uuid)).length,
)

export const komariTrafficRate = computed(() => {
  let down = 0
  let up = 0

  for (const node of komariVisibleNodes.value) {
    const live = komariLive.value[node.uuid]

    if (!live) continue

    down += live.network.down
    up += live.network.up
  }

  return { down, up }
})

export const komariTotalTraffic = computed(() => {
  let down = 0
  let up = 0

  for (const node of komariVisibleNodes.value) {
    const live = komariLive.value[node.uuid]

    if (!live) continue

    down += live.network.totalDown
    up += live.network.totalUp
  }

  return { down, up, total: down + up }
})

let socket: WebSocket | null = null
let reconnectTimer: ReturnType<typeof setTimeout> | null = null
let active = false
let requestSeq = 0

const clearReconnect = () => {
  if (!reconnectTimer) return

  clearTimeout(reconnectTimer)
  reconnectTimer = null
}

const scheduleReconnect = () => {
  if (!active) return

  clearReconnect()
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null
    openSocket()
  }, RECONNECT_DELAY)
}

const applyMessage = (raw: string) => {
  let payload: KomariSocketPayload

  try {
    payload = JSON.parse(raw) as KomariSocketPayload
  } catch {
    return
  }

  if (payload.status !== 'success' || !payload.data) return

  if (Array.isArray(payload.data.online)) komariOnline.value = payload.data.online

  if (payload.data.data) komariLive.value = { ...komariLive.value, ...payload.data.data }

  komariUpdatedAt.value = Date.now()
}

const openSocket = () => {
  const url = komariWebSocketUrl(komariApiBase.value)

  if (!url) return

  socket?.close()

  const ws = new WebSocket(url)

  socket = ws

  ws.onopen = () => ws.send('get')
  ws.onmessage = (event) => applyMessage(String(event.data))
  ws.onclose = () => {
    if (socket === ws) socket = null

    scheduleReconnect()
  }
  ws.onerror = () => ws.close()
}

export const refreshKomari = async (): Promise<void> => {
  const seq = ++requestSeq

  komariLoading.value = true

  try {
    const nodes = await fetchKomariNodes(komariApiBase.value)

    if (seq !== requestSeq) return

    komariNodes.value = nodes
    komariError.value = null
  } catch {
    if (seq === requestSeq) komariError.value = 'network'
  } finally {
    if (seq === requestSeq) komariLoading.value = false
  }
}

export const startKomari = (): void => {
  if (!active) {
    active = true
    openSocket()
  }

  void refreshKomari()
}

export const stopKomari = (): void => {
  active = false
  clearReconnect()

  socket?.close()
  socket = null
}

// A changed endpoint invalidates the live cache and reconnects immediately.
watch(komariApiBase, () => {
  komariNodes.value = []
  komariLive.value = {}
  komariOnline.value = []
  komariUpdatedAt.value = null
  komariError.value = null

  if (!active) return

  openSocket()
  void refreshKomari()
})
