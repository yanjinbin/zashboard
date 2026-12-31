export interface ProxyGroupTipRule {
  match: RegExp
  tip: string
}

export const PROXY_GROUP_TIPS: readonly ProxyGroupTipRule[] = [
  {
    match: /港新日高可用/,
    tip: '主力高可用池：默认按「🇭🇰 v6vps-hk-cmin2-移动顶尖 → 🇯🇵 Taxi-东京软银 → ✈️ 机场·新日备用」自动故障转移（电信 / 联通等非移动宽带自动优先「🇯🇵 Taxi-东京软银」），同时作为 AI 逃生通道与家宽前置中继',
  },
  {
    match: /v6vps-hk-cmin2|v6vps/i,
    tip: '香港 v6vps 1/2 号机合并高可用池（3TB 流量，纯 IPv6 全三网 CMIN2，移动直连 43ms 零丢包），移动宽带下「🚀 港新日高可用」与「📥 大流量下载」首选，需开启 IPv6',
  },
  {
    match: /Taxi-?东京软银/i,
    tip: '日本东京软银直连（vps.taxi，2TB 流量，纯 IPv4，移动 38ms / 单流 232M，AI 与日区流媒体原生解锁）；电信 / 联通等非移动宽带自动排首位，同时作 DNS 与 STUN 出口首选',
  },
  {
    match: /lumen\s*移动快乐机|lumen/i,
    tip: '新加坡 NexRoute 双栈直连（2TB 流量，移动 Lumen-CMI 65ms 零丢包），适合移动宽带日常与油管备选；电信不建议，丢包严重',
  },
  {
    match: /AI\s*美西家宽注册节点/i,
    tip: '选一个加州周边城市，作为你的 Claude 账号注册节点',
  },
  {
    match: /AI\s*(?:稳定逃生通道|备用线路)/i,
    tip: '经「🚀 港新日高可用」中继落地加州洛杉矶，晚高峰直连抖动时切换，出口 IP 不变',
  },
  {
    match: /机场·?新日备用|新日节点/,
    tip: '电信移动联通三网通吃的新加坡 / 日本机场节点，作港日自建兜底备选',
  },
  {
    match: /Apple\s*更新/i,
    tip: '想不要升级 iPhone 系统，选 REJECT',
  },
  {
    match: /^(?:🚕\s*)?(?:taxi|加州洛杉矶)$/i,
    tip: '三网优化美西落地（加州洛杉矶 / vps.taxi，9929 + CMIN2），AI 默认主力，IPv4 / IPv6 自动切换',
  },
  {
    match: /^taxi-la-ipv4$/i,
    tip: '美西 taxi IPv4 协议故障转移（AnyTLS → Hysteria2 → TUIC）',
  },
  {
    match: /^taxi-la-ipv6$/i,
    tip: '美西 taxi IPv6 协议故障转移，适合已开通 IPv6 的宽带',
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
    match: /节点选择/,
    tip: '海外兜底与 Telegram 出口，默认走「🚀 港新日高可用」；也可直切「🇯🇵 Taxi-东京软银」「🇭🇰 v6vps-hk-cmin2-移动顶尖」「🇸🇬lumen移动快乐机」「✈️ 机场·新日备用」「🏠 家宽代理」「🌍 全球地区 (自选)」或各 AI 专用组',
  },
  {
    match: /油管/,
    tip: 'YouTube、Spotify、Apple TV+ 与 X 媒体；默认走「🚀 港新日高可用」，也可直选「🇭🇰 v6vps-hk-cmin2-移动顶尖」「🇯🇵 Taxi-东京软银」或「🇸🇬lumen移动快乐机」',
  },
  {
    match: /^Claude专用$/i,
    tip: '默认走「🚕 加州洛杉矶」；晚高峰抖动切「🛟 AI稳定逃生通道」（出口 IP 不变），账号注册切「🏡 AI美西家宽注册节点」',
  },
  {
    match: /^OpenAI专用$/i,
    tip: '默认走「🚕 加州洛杉矶」；晚高峰切「🛟 AI稳定逃生通道」，也可切「🏠 家宽代理」或日区原生「🇯🇵 Taxi-东京软银」',
  },
  {
    match: /^Antigravity专用$/i,
    tip: 'Antigravity、Gemini 与 Google 账号专用，默认走「🚕 加州洛杉矶」；备选「🛟 AI稳定逃生通道」「🏠 家宽代理」「🌍 全球地区 (自选)」或日区「🇯🇵 Taxi-东京软银」',
  },
  {
    match: /大流量下载/,
    tip: '开发者大文件下载分流，移动宽带默认优先「🇭🇰 v6vps-hk-cmin2-移动顶尖」（3TB 流量），非移动宽带自动优先「🇯🇵 Taxi-东京软银」（2TB 流量），备选「🚀 港新日高可用」或 DIRECT',
  },
  {
    match: /Apple\s*服务/i,
    tip: 'App Store、iCloud、APNs 等日常服务，默认 DIRECT 直连即可',
  },
  {
    match: /社交媒体/,
    tip: 'X、TikTok、LinkedIn 分流，默认走「🚀 港新日高可用」，也可切港日自建节点或「🌍 全球地区 (自选)」',
  },
  {
    match: /Google\s*搜索/i,
    tip: 'Google 搜索与泛域名流量，默认走「🚀 港新日高可用」，也可切「🇭🇰 v6vps-hk-cmin2-移动顶尖」「🇯🇵 Taxi-东京软银」或「Antigravity专用」',
  },
  {
    match: /DNS\s*出口/i,
    tip: '境外加密 / 明文 DNS 出口（fallback 隐藏组），默认优先「🇯🇵 Taxi-东京软银」，故障时依次回退「Claude专用」「OpenAI专用」「Antigravity专用」',
  },
  {
    match: /STUN\s*出口/i,
    tip: '境外 WebRTC STUN 出口（fallback 隐藏组，大陆 IP 已直连），默认优先「🇯🇵 Taxi-东京软银」，故障时依次回退「Claude专用」「REJECT」「DIRECT」',
  },
  {
    match: /全球地区|国家地区选择/,
    tip: '按国家 / 地区手动搜索并指定出口，适合有区域限制的网站、流媒体或注册服务',
  },
  {
    match: /^(?:♻️\s*)?自动选择$/,
    tip: '每分钟测速自动选最低延迟的自建主力节点（香港移动快乐 + taxi）',
  },
  {
    match: /^(?:🛡️\s*)?故障转移$/,
    tip: '按顺序优先香港移动快乐，再回落美西 taxi，仅在当前节点不可用时切换',
  },
  {
    match: /^(?:🇭🇰\s*)?香港节点$/,
    tip: '香港自建 + 机场香港节点故障转移，低延迟访问海外常用服务',
  },
  {
    match: /^(?:🇯🇵\s*)?日本节点$/,
    tip: '机场日本节点手动选择，适合日区流媒体、游戏或低延迟需求',
  },
  {
    match: /^(?:🇺🇸\s*)?美国节点$/,
    tip: '机场美国节点故障转移，适合美区服务与常规美西出口',
  },
  {
    match: /^广告过滤$/,
    tip: '广告与跟踪域名拦截组，默认 REJECT，误杀时可临时切 DIRECT',
  },
  {
    match: /^GLOBAL$/,
    tip: '全局模式专用出口，仅在切换为「全局模式」时生效',
  },
  {
    match: /^(?:🇹🇼\s*)?台湾$/,
    tip: '台湾节点，适合台区流媒体与本地服务',
  },
  {
    match: /^(?:🇯🇵\s*)?日本$/,
    tip: '日本节点，适合日区流媒体、游戏与低延迟访问',
  },
  {
    match: /^(?:🇸🇬\s*)?新加坡$/,
    tip: '新加坡节点，延迟低，AI 与多数国际服务可用性高',
  },
  {
    match: /^(?:🇰🇷\s*)?韩国$/,
    tip: '韩国节点，适合韩区游戏与本地服务',
  },
  {
    match: /^(?:🇲🇴\s*)?澳门$/,
    tip: '澳门节点，低延迟粤港澳周边出口',
  },
  {
    match: /^(?:🇺🇸\s*)?美国$/,
    tip: '美国节点，适合美区流媒体、AI 与美区账号服务',
  },
  {
    match: /^(?:🇨🇦\s*)?加拿大$/,
    tip: '加拿大节点，北美备选出口，风控通常比美国宽松',
  },
  {
    match: /^(?:🇦🇺\s*)?澳洲$/,
    tip: '澳大利亚节点，适合澳区与大洋洲服务',
  },
  {
    match: /^(?:🇬🇧\s*)?英国$/,
    tip: '英国节点，适合英区流媒体与欧洲服务',
  },
  {
    match: /^(?:🇫🇷\s*)?法国$/,
    tip: '法国节点，法区与欧盟服务出口',
  },
  {
    match: /^(?:🇩🇪\s*)?德国$/,
    tip: '德国节点，欧洲核心节点，欧区业务稳定出口',
  },
  {
    match: /^(?:🇪🇺\s*)?欧洲其他$/,
    tip: '意大利、挪威、乌克兰等其他欧洲国家节点',
  },
  {
    match: /^(?:🌏\s*)?东南亚$/,
    tip: '菲律宾、泰国、越南、马来西亚、印尼等东南亚节点',
  },
  {
    match: /^(?:🌐\s*)?其他地区$/,
    tip: '土耳其、尼日利亚、印度、阿根廷、巴西等低价区 / 小众地区节点',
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
