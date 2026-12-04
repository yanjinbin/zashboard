import { latencyMapOf, proxyMap, smartOrderMap, type LatencyMap } from '@/assembly/proxies'
import { NOT_CONNECTED, PROXY_SORT_TYPE } from '@/constant'
import { isProxyGroup } from '@/helper'
import {
  isProxyNodeSearchMode,
  matchProxySearchKeyword,
  proxySearchKeyword,
} from '@/helper/proxy-search'
import {
  hideUnavailableProxies,
  proxyGroupFilterMap,
  proxySortType,
  useSmartGroupSort,
} from '@/store/settings'
import { computed, type ComputedRef } from 'vue'

export function useRenderProxyList(proxies: ComputedRef<string[]>, groupName?: string) {
  const latencyMap = latencyMapOf(groupName)

  const renderProxies = computed(() => {
    const filtered = filterProxies(proxies.value, groupName, latencyMap.value)

    return sortProxies(filtered, groupName, latencyMap.value)
  })

  const proxiesCount = computed(() => {
    const latencies = latencyMap.value
    let available = 0

    for (const proxy of renderProxies.value) {
      if ((latencies.get(proxy) ?? NOT_CONNECTED) !== NOT_CONNECTED) {
        available++
      }
    }

    return `${available}/${proxies.value.length}`
  })

  return { renderProxies, proxiesCount }
}

const filterProxies = (
  proxies: string[],
  groupName: string | undefined,
  latencyMap: LatencyMap,
) => {
  let result = proxies

  if (hideUnavailableProxies.value) {
    result = result.filter(
      (name) => isProxyGroup(name) || (latencyMap.get(name) ?? NOT_CONNECTED) > NOT_CONNECTED,
    )
  }

  if (isProxyNodeSearchMode.value && proxySearchKeyword.value) {
    const keyword = proxySearchKeyword.value
    result = result.filter((name) => matchProxySearchKeyword(name, keyword))
  }

  const groupKeyword = groupName ? proxyGroupFilterMap.value[groupName] : ''
  if (groupKeyword) {
    result = result.filter((name) => matchProxySearchKeyword(name, groupKeyword))
  }

  return result
}

const sortProxies = (proxies: string[], groupName: string | undefined, latencyMap: LatencyMap) => {
  if (groupName && useSmartGroupSort.value && smartOrderMap.value[groupName]) {
    return sortBySmartOrder(proxies, smartOrderMap.value[groupName])
  }

  if (proxySortType.value === PROXY_SORT_TYPE.DEFAULT) {
    return proxies
  }

  const groups: string[] = []
  const nodes: string[] = []
  proxies.forEach((proxy) => {
    ;(isProxyGroup(proxy) ? groups : nodes).push(proxy)
  })

  const sortFunc = getSortFunc(proxySortType.value, latencyMap)
  return groups.concat(nodes.sort(sortFunc))
}

const sortBySmartOrder = (proxies: string[], orderMap: Record<string, number>) => {
  return [...proxies].sort((a, b) => {
    const ia = orderMap[a] ?? Number.MAX_SAFE_INTEGER
    const ib = orderMap[b] ?? Number.MAX_SAFE_INTEGER
    return ia - ib
  })
}

const getSortFunc = (sortType: PROXY_SORT_TYPE, latencyMap: LatencyMap) => {
  const latencyFor = (name: string) => {
    const latency = latencyMap.get(name) ?? NOT_CONNECTED

    return latency === NOT_CONNECTED ? Infinity : latency
  }
  switch (sortType) {
    case PROXY_SORT_TYPE.PROTOCOL:
      return (a: string, b: string) => {
        const ipv6 = Number(isIPv6Node(b)) - Number(isIPv6Node(a))
        if (ipv6) return ipv6

        const protocol = protocolRank(a) - protocolRank(b)
        if (protocol) return protocol

        const left = latencyFor(a)
        const right = latencyFor(b)
        if (left !== right) return left < right ? -1 : 1

        return 0
      }
    case PROXY_SORT_TYPE.NAME_ASC:
      return (a: string, b: string) => a.localeCompare(b)
    case PROXY_SORT_TYPE.NAME_DESC:
      return (a: string, b: string) => b.localeCompare(a)
    case PROXY_SORT_TYPE.LATENCY_ASC:
      return (a: string, b: string) => latencyFor(a) - latencyFor(b)
    case PROXY_SORT_TYPE.LATENCY_DESC:
      return (a: string, b: string) => latencyFor(b) - latencyFor(a)
    default:
      return undefined
  }
}

// Protocol preference for PROXY_SORT_TYPE.PROTOCOL: TUIC, Hy2, AnyTLS, then
// VLESS; anything else keeps the provider order behind them.
const PROTOCOL_RANK: Record<string, number> = {
  tuic: 0,
  hysteria2: 1,
  hysteria: 1,
  anytls: 2,
  vless: 3,
}
const UNKNOWN_PROTOCOL_RANK = 4

const isIPv6Node = (name: string) => /[-_\s](?:ip)?v6$/i.test(name)

const protocolRank = (name: string) => {
  const type = proxyMap.value[name]?.type?.toLowerCase() ?? ''

  return PROTOCOL_RANK[type] ?? UNKNOWN_PROTOCOL_RANK
}
