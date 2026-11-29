---
title: Gopeed 2.0.0 正式发布，全新界面、更多下载协议和扩展能力
published: 2026-11-28
categories: 独立开发
imageBorder: false
tags:
  - gopeed
---

Gopeed v2.0.0 已经发布了！这次开发和测试花了 **8 个多月**，中间发了 4 轮 Beta。一共有 **33 位贡献者**参与，合并了 **132 个 PR**，累计改动约 **16 万行代码**。

上次发 1.9.3 的时候，我还在说做完 `ed2k` 就专心搞新 UI。鸽了这么久，新界面总算能跟大家见面了😂。

[官网下载](https://gopeed.com/zh#downloads) · [GitHub Release](https://github.com/GopeedLab/gopeed/releases/tag/v2.0.0)

---

## v2.0.0 主要更新

### 全新的 UI

![Gopeed 2.0.0 的深色展示图，左侧是 macOS 主窗口，右侧是手机任务列表](gopeed-v2.0.0-release/desktop-mobile-overview.webp)

**冷峻、克制的极简科技风**\
高对比的黑白配色，搭配深灰层次和无边框设计，整个界面干净利落，又有一点硬朗。

**批量任务管理**\
可以多选任务，一起暂停、继续或删除。

![批量选择模式下，可以勾选多条任务再暂停、继续或删除](gopeed-v2.0.0-release/batch-selection.webp)

**独立创建任务窗口**\
桌面端每次点「创建任务」都会打开一个新窗口。可以同时开着多个创建窗口，分别填写链接和设置。

![macOS 上的独立创建任务窗口](gopeed-v2.0.0-release/create-task-window.webp)

**独立下载进度窗口**\
浏览器接管时可自动弹出，关掉小窗也能继续下载。

![独立下载进度窗口，正在下载 Ubuntu 镜像并显示各条连接](gopeed-v2.0.0-release/download-progress.webp)

> 感谢社区小伙伴 `@w19996`。进度、连接状态和暂停按钮都收在一个小窗里，挂着大文件的时候特别顺手。 [PR #1650](https://github.com/GopeedLab/gopeed/pull/1650)

**任务详情和状态统计**\
右侧抽屉集中展示详情、文件和统计。HTTP 任务能看连接进度，BT 任务能看分片和 Peer。

![任务的详情页，显示文件名、下载状态、进度和速度](gopeed-v2.0.0-release/http-task-details.webp)

![任务的文件页，显示 BT 文件树和各文件的下载进度](gopeed-v2.0.0-release/task-details.webp)

![HTTP 任务的统计页，显示连接状态和各条连接的下载进度](gopeed-v2.0.0-release/http-task-statistics.webp)

![BT 任务的统计页，显示分片图和对等节点信息](gopeed-v2.0.0-release/task-statistics.webp)

### 更多协议的支持

**HLS（`.m3u8`）**\
支持下载 `.m3u8` 点播链接，自动把分片合并成一个可以直接播放的视频文件。

> 感谢 `@shenbururen` 把 HLS 做进了下载内核，连分片重试、重启后续传这些细节都补了测试。 [PR #1515](https://github.com/GopeedLab/gopeed/pull/1515)

**FTP / FTPS / FTPES**\
支持下载单个文件或整个目录，整目录下载时会保留原有的子目录结构。

> 感谢 `@silasmariusz`。三种连接方式都在 NAS 上实测了一遍，连服务器限制连接数、下载时断线这些情况也测到了。 [PR #1569](https://github.com/GopeedLab/gopeed/pull/1569)

### 扩展引擎增强

**WebView**\
有些网站要等网页脚本执行完才拿得到下载信息。扩展现在可以用 WebView 加载这类页面，并使用独立的会话和代理配置。

```js
async function readPageTitle(url) {
  // 在后台打开一个 WebView。
  const page = await gopeed.runtime.webview.open({ headless: true })
  try {
    await page.goto(url)
    // 在页面里执行 JavaScript，读出网页标题。
    return await page.execute(() => document.title)
  } finally {
    await page.close() // 用完关掉页面。
  }
}
```

**内置 FFmpeg**\
比如下载 YouTube 视频时，如果画面和声音是分开提供的，新版扩展会调用内置 FFmpeg，自动把视频轨和音轨合并成一个带声音的 MP4。 [YouTube 扩展](https://github.com/monkeyWie/gopeed-extension-youtube)

我们把 FFmpeg 以 WebAssembly（WASM）模块的形式内置到 Gopeed 下载内核里，所以桌面端、移动端和自部署的 Web 版都可以用这项能力，无需另外安装 FFmpeg。Web 版的合并由服务端完成。

```js
gopeed.events.onResolve(async (ctx) => {
  // 换成实际的视频轨和音轨地址。
  const video = { url: 'https://example.com/video.mp4' }
  const audio = { url: 'https://example.com/audio.m4a' }

  // 下载任务开始读取时，再用 FFmpeg 合并两条轨道。
  const url = await gopeed.runtime.blob.createObjectURL(
    () => gopeed.runtime.ffmpeg.merge({ video, audio }),
    { contentType: 'video/mp4' },
  )

  // 将合并后的 MP4 作为一个文件下载。
  ctx.res = { files: [{ name: 'merged.mp4', req: { url } }] }
})
```

**Blob 和流式下载**\
扩展可以把自己生成的内容或流式数据交给 Gopeed 下载。比如扩展从接口拿到字幕内容后，可以直接将它保存成一个文件。 [扩展升级预告](/posts/gopeed-extension-major-upgrade-coming)

这个 `onResolve` 回调把一行文字变成一个 `hello.txt` 下载项。

```js
gopeed.events.onResolve(async (ctx) => {
  // 把一行文字装进 Blob。
  const blob = new Blob(['Hello, Gopeed!\n'], { type: 'text/plain' })

  // 给这段内容生成一个 Gopeed 可以下载的地址。
  const url = await gopeed.runtime.blob.createObjectURL(blob)

  // 返回文件名、大小和下载地址。
  ctx.res = {
    files: [{ name: 'hello.txt', size: blob.size, req: { url } }],
  }
})
```

![macOS 版扩展商店里的视频、网盘和其他扩展](gopeed-v2.0.0-release/extension-store.webp)

### 用任务组管理整批文件

以前用扩展批量下载，如果有100个文件下载就会在任务列表出现100个任务，直接刷屏体验非常糟糕，现在优化成扩展支持把多任务下载归成一个任务组，在列表里只占一行，展开就能看每个文件的进度。

![一个模型仓库示例合为一组，展开后可以查看组内各项的下载状态](gopeed-v2.0.0-release/task-group.webp)

> 感谢 `@wufeng5702` 把任务组从下载内核一路做到了界面。 [PR #1594](https://github.com/GopeedLab/gopeed/pull/1594)

### 下载目录自动分类

社区里不少用户提过下载目录自动分类的需求，这次我们和贡献者一起打磨了分类规则。使用默认下载目录时，Gopeed 会按文件名后缀把文件放到对应的目录，比如把 PDF 放进「文档」。功能默认关闭，可以在「设置 → 下载设置」里打开「按文件类型自动分类」。

![下载设置中的自动分类开关和各分类目录](gopeed-v2.0.0-release/download-categories.webp)

> 感谢 `@wufeng5702` 一起打磨这个功能，连后缀重复时的提示也考虑到了。 [PR #1572](https://github.com/GopeedLab/gopeed/pull/1572)

### FFI 直连 Go 内核

以前界面要通过本地 HTTP 服务和 Go 内核通信。Windows 和 iOS 默认监听本地 TCP 端口，macOS、Linux 和 Android 默认走 Unix Socket。这套方案的弊端非常多。比如 Windows 上有用户开了系统代理，导致 Gopeed 自己的本地 HTTP 请求失败，整个应用都用不了。还有用户发现 360 显示 Gopeed 的网络流量偏高，因为界面和内核的通信走了本地 TCP 协议栈，也被算进了网络流量。

2.0.0 的桌面端用 Dart FFI 直接调用 Go 内核，移动端也改为通过原生桥接在进程内调用。以前界面依赖本地 API，关掉服务也就没法操作下载。现在内核和 API 服务可以独立运行，需要远程管理或接入 MCP 时，可以在「设置 → 高级设置」单独启动 API 服务，用完关掉也不会中断正在进行的下载。

### MCP 支持，用一句话管理下载

接入 Gopeed 的 MCP 后，我觉得最实用的是可以让 Agent 帮你找资源，找到后直接交给 Gopeed 下载。比如对 Claude Code 或 Cursor 说「帮我找 Ubuntu 最新 LTS 版的官方镜像，用 Gopeed 下载」，Agent 就能去找下载链接，再调用 Gopeed 创建任务。你还可以接着问下到哪了，或者让它暂停、恢复任务。家里有台常开的 NAS 跑着 Gopeed，也可以让 Agent 把下载交给 NAS。

桌面端到「设置 → 高级设置」开启 TCP API 和 MCP 服务，再点「接入 MCP Agent」，选你正在用的客户端，复制对应的配置就可以了。

![Gopeed 的 MCP Agent 接入向导，可以切换客户端并复制配置](gopeed-v2.0.0-release/mcp-agent.webp)

> 感谢 `@Ashish6298` 给 MCP 补了速度查询工具。现在可以直接问 Agent 所有任务加起来下得有多快、还有几个任务在跑。

### 一些值得一提的改动

**HTTP 下载完成后自动校验哈希**\
下载 Ubuntu 镜像时，可以在创建任务的「高级」选项里选 SHA-256，并填入官网给出的哈希值。文件下完后，Gopeed 会自动计算哈希并比对。如果对不上，任务就会报错，省得等到写启动盘时才发现镜像有问题。

![创建 HTTP 任务时可在高级选项设置校验和算法及预期哈希值](gopeed-v2.0.0-release/http-checksum.webp)

> 感谢 `@Ashish6298` 把校验加进了下载流程，也给命令行补了同样的参数，写下载脚本时也能用上。 [PR #1542](https://github.com/GopeedLab/gopeed/pull/1542)

**iOS 后台下载和灵动岛**\
用支持灵动岛的 iPhone 下载大文件时，切出去回消息也能看到下载百分比，长按灵动岛还能看速度和已下载的大小。锁屏上也能通过实时活动查看进度。

iOS 26 及以上可以在「基础设置」开启 `Continued Processing (iOS 26+)`。切到其他应用或锁屏后，下载可以由系统继续调度，无需授予定位权限。

> 感谢 `@UltraGeek0102` 做了后台下载和实时活动，还处理了系统接管时重复显示进度的问题。 [PR #1514](https://github.com/GopeedLab/gopeed/pull/1514)

**GitHub 镜像系统重构**\
旧版的 GitHub 镜像由前端处理，用于刷新 BT Tracker 订阅和下载安装包。2.0.0 把这份配置移到了下载器内核（Downloader），安装和更新 GitHub 扩展时也能用上。比如在 NAS 上安装扩展，启用镜像后遇到 GitHub 直连失败，Gopeed 会按配置继续尝试镜像。旧的 Web 通用代理接口 `/api/web/proxy` 也一并移除了，减少了服务端被当作通用转发代理滥用的风险。

**TLS 指纹兼容性**\
比如下载 ChatGPT 网页版生成的附件，浏览器里能下，交给不少下载器接管却会失败。这类附件经过 Cloudflare CDN，CDN 可以根据 HTTPS 握手时的 TLS 指纹（如 JA3）识别客户端。Gopeed 2.0.0 针对这个场景做了适配，浏览器扩展可以把这类附件交给 Gopeed 下载。 [Cloudflare 的 TLS 指纹文档](https://developers.cloudflare.com/bots/additional-configurations/ja3-ja4-fingerprint/)

**Android 浏览器接管**\
修好了 Via 浏览器的下载接管，选择 Gopeed 后，下载链接会直接带到创建任务界面。

## 后记

作为一个打工牛马，留给 Gopeed 的时间比较零碎。这次新版本发布，多亏了社区里做贡献的小伙伴们，AI Agent 也帮我推进了不少改动。

做这一版的过程中，我也慢慢摸出了一套用着挺顺的 AI 工作流。现在上下班路上，拿出手机就能给 Agent 派任务，也能看看它做完的改动。关于这部分，回头可以单独出一篇文章，分享一下我的 AI 工作流经验。
