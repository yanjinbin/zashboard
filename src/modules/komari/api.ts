export interface KomariNode {
  uuid: string
  name: string
  cpu_name: string
  virtualization: string
  arch: string
  cpu_cores: number
  os: string
  kernel_version: string
  region: string
  mem_total: number
  swap_total: number
  disk_total: number
  group: string
  tags: string
  hidden: boolean
}

export interface KomariLive {
  cpu: { usage: number }
  ram: { total: number; used: number }
  swap: { total: number; used: number }
  load: { load1: number; load5: number; load15: number }
  disk: { total: number; used: number }
  network: { up: number; down: number; totalUp: number; totalDown: number }
  connections: { tcp: number; udp: number }
  uptime: number
  process: number
  updated_at: string
}

export const trimKomariBase = (base: string) => base.trim().replace(/\/+$/, '')

export const komariWebSocketUrl = (base: string): string => {
  const root = trimKomariBase(base)

  if (!root) return ''

  return `${root.replace(/^http/, 'ws')}/api/clients`
}

export const fetchKomariNodes = async (base: string): Promise<KomariNode[]> => {
  const root = trimKomariBase(base)

  if (!root) throw new Error('empty endpoint')

  const response = await fetch(`${root}/api/nodes`, {
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const body = (await response.json()) as { data?: KomariNode[] }

  return body.data ?? []
}
