export interface ProxyGroupTipRule {
  match: RegExp
  tip: string
}

export const PROXY_GROUP_TIPS: readonly ProxyGroupTipRule[] = [
  {
    match: /移动专线\s*CMIN2|CMIN2\s*移动专线/i,
    tip: '开通 IPv6 的中国移动宽带用户专享',
  },
  {
    match: /AI\s*美西家宽注册节点/i,
    tip: '选一个加州周边城市，作为你的 Claude 账号注册节点',
  },
  {
    match: /AI\s*备用线路/i,
    tip: '通过香港中继，稳定性好',
  },
  {
    match: /新日节点/,
    tip: '电信移动联通用户通吃节点',
  },
  {
    match: /Apple\s*更新/i,
    tip: '想不要升级 iPhone 系统，选 REJECT',
  },
  {
    match: /美港节点-故障转移/,
    tip: '主力推荐：香港移动快乐线路自动容灾，晚高峰（18:00–23:00）优先选',
  },
  {
    match: /^(?:🚕\s*)?taxi$/i,
    tip: '三网优化美西落地（vps.taxi），AI 默认主力，IPv4 / IPv6 自动切换',
  },
  {
    match: /低倍率节点/,
    tip: '0.1 倍流量消耗，适合白天或非晚高峰看视频与下载',
  },
  {
    match: /移动快乐\s*CMI/i,
    tip: '香港 1TB 移动快乐 CMI 线路，中国移动宽带直连友好',
  },
  {
    match: /家宽代理/,
    tip: '原生 / 星链 / 家宽 IP（已排除香港），适合对 IP 纯净度要求高的服务',
  },
  {
    match: /加州家宽节点/,
    tip: '加州多城市家宽落地（经中继优选），适合美区账号注册与防风控',
  },
  {
    match: /PEER739-不续费/i,
    tip: '临时补充线路（到期不续费），仅作备用',
  },
  {
    match: /节点选择/,
    tip: '海外兜底、Telegram 与加密 DNS 出口，默认选第一项即可',
  },
  {
    match: /油管/,
    tip: 'YouTube、Spotify、Apple TV 与 X 媒体；晚高峰优先美港故障转移或 CMIN2',
  },
  {
    match: /^(?:Claude|Antigravity|OpenAI)专用$/i,
    tip: '默认走 taxi；电信/联通晚高峰掉线可切「🛟 AI 备用线路」，出口 IP 不变',
  },
  {
    match: /大流量下载/,
    tip: '开发者大文件下载分流，默认走 0.1 倍低倍率节点省流量',
  },
  {
    match: /Apple\s*服务/i,
    tip: 'App Store、iCloud、APNs 等日常服务，默认 DIRECT 直连即可',
  },
  {
    match: /社交媒体/,
    tip: 'X、TikTok、LinkedIn 分流，需特定地区或更高纯净度可切家宽 / 国家地区',
  },
  {
    match: /Google\s*搜索/i,
    tip: 'Google 搜索与泛域名流量，默认跟随油管组',
  },
]

export const getProxyGroupTip = (name?: string): string | undefined => {
  if (!name) return undefined

  return PROXY_GROUP_TIPS.find((rule) => rule.match.test(name))?.tip
}

export const buildProxyTipContent = (tip: string, fullName?: string): HTMLElement => {
  const wrapper = document.createElement('div')
  wrapper.className = 'flex flex-col gap-1 text-xs leading-relaxed'

  if (fullName) {
    const title = document.createElement('div')
    title.className = 'font-medium opacity-80'
    title.textContent = fullName
    wrapper.append(title)
  }

  const body = document.createElement('div')
  body.textContent = tip
  wrapper.append(body)

  return wrapper
}
