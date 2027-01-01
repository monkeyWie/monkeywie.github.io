---
title: Gopeed 2.1.0 发布，把扩展能力带到浏览器里
published: 2027-01-01
description: Gopeed 2.1.0 支持浏览器调用站点扩展、按文件设置下载选项和文件列表按需加载，附 B 站和 GitHub 实操演示。
categories: 独立开发
imageBorder: false
tags:
  - gopeed
---

大家元旦快乐，Gopeed v2.1.0 发布了！

[2.0.0](/posts/gopeed-v200-release) 发完本来准备修修 Bug，发个 2.0.1 的，结果在做浏览器扩展的过程中又冒出来不少有意思的想法，做着做着就都给加进去了，干脆直接跳到 2.1.0 了😂。

一个多月的时间，合并了 **36 位贡献者的 113 个 PR**，下面挑几个我觉得比较实用的介绍一下。

[官网下载](https://gopeed.com/zh#downloads) · [GitHub Release](https://github.com/GopeedLab/gopeed/releases/tag/v2.1.0)

---

## v2.1.0 主要更新

### 把 Gopeed 的扩展能力带到浏览器里

<video controls playsinline preload="none" width="1280" height="870" style="width:100%;height:auto;border-radius:8px" aria-label="B 站实操 · 从网页下载按钮选择分 P、弹幕和仅音频" poster="/gopeed-v2.1.0/bili.jpg" src="/gopeed-v2.1.0/bili.mp4"><a href="/gopeed-v2.1.0/bili.mp4">B 站实操 · 从网页下载按钮选择分 P、弹幕和仅音频</a></video>

之前专门做了个[扩展商店](/posts/gopeed-v192-release)，解决了用户不知道去哪找扩展的问题。然后又发现一个问题，扩展倒是装上了，很多人不知道怎么用。

比如装了个 B 站扩展，正常人的第一反应估计都是打开这个扩展看看，结果发现根本打不开。不看使用说明的话，谁知道要把 B 站的网页地址复制到 Gopeed 里新建任务呢？

> 说不定后面还真能打开了，最近在规划给扩展加上 UI 的能力。

其实我在 B 站看视频，想下载的话，最方便的就是视频下面有个下载按钮，点一下就能下。

所以这次把浏览器扩展和 Gopeed 里的扩展打通了。像上面演示的那样，点一下「下载视频」，就可以直接在网页上[选画质、选分 P](https://github.com/GopeedLab/gopeed/pull/1723)了。

另外，这次还给扩展加了个[懒加载模式](https://github.com/GopeedLab/gopeed/pull/1804)。

之前 Hugging Face 扩展的作者反馈，解析一些大模型仓库时经常会超时。以前哪怕只想下一个文件，扩展也得先深度遍历整个仓库，一次性把所有文件都解析出来。

现在文件列表可以按需加载了。目录层级再深，点开哪一层才加载哪一层。那要是光一个目录下就有上万个文件呢？也可以分页，先列出第一页，往后翻再加载下一页。

为了试下效果，我写了个 GitHub 仓库下载扩展，拿 [Gopeed](https://github.com/GopeedLab/gopeed) 自己的仓库跑了下。

<video controls playsinline preload="none" width="1280" height="870" style="width:100%;height:auto;border-radius:8px" aria-label="GitHub 实操 · 按需展开 pkg/base 并下载两个 Go 源文件" poster="/gopeed-v2.1.0/git.jpg" src="/gopeed-v2.1.0/git.mp4"><a href="/gopeed-v2.1.0/git.mp4">GitHub 实操 · 按需展开 pkg/base 并下载两个 Go 源文件</a></video>

另外，这次还重新设计了浏览器扩展调用 Gopeed 内核的方式。现在浏览器扩展和客户端共用一套 API，**Gopeed 内核提供的所有能力，浏览器扩展都能调用了。**

比如以后就可以直接在浏览器扩展里管理下载任务，查看进度、暂停或者继续下载，都不用再切回客户端了。

![浏览器扩展可以通过桌面端和 Flutter 界面共用本机 Go 内核，也可以通过 HTTP API 直接连接服务器上的 Gopeed](gopeed-v2.1.0-release/core.svg)

> 使用以上功能，请将 [Gopeed 浏览器扩展](https://github.com/GopeedLab/browser-extension) 和 Gopeed 里对应的站点扩展都升级到支持该功能的最新版本。

### MCP 能力升级

<video controls playsinline preload="none" width="1280" height="790" style="width:100%;height:auto;border-radius:8px" aria-label="ZCode 通过 Gopeed MCP 安装扩展并下载 B 站视频" poster="/gopeed-v2.1.0/mcp.jpg" src="/gopeed-v2.1.0/mcp.mp4"><a href="/gopeed-v2.1.0/mcp.mp4">ZCode 通过 Gopeed MCP 安装扩展并下载 B 站视频</a></video>

上个版本接入 MCP 后，AI 已经能帮忙创建和管理下载任务了。这次又加了[安装、配置、更新和测试扩展](https://github.com/GopeedLab/gopeed/pull/1749)的功能。

上面这个例子我只给了 ZCode 一个 B 站视频链接，跟它说「用 Gopeed 下载这个视频，缺扩展就自己装一个」，它就通过 MCP 装好扩展，把视频也下好了。

### 单独打包发布 CLI

其实 Gopeed 一直都有命令行版本，以前得先装个 Go，再用 `go install` 安装。这次给 JS SDK 做扩展测试套件，跑测试要用到 CLI，干脆就一起[打包发布](https://github.com/GopeedLab/gopeed/releases/tag/v2.1.0)了，下载 `gopeed-cli` 开头的压缩包解压就能用。

这样 Agent 除了通过 MCP 调用 Gopeed 客户端，也可以直接用 CLI 下载文件，连客户端都不用装。后面我可能还会给 CLI 配个 Skill，方便 Agent 直接调用。

### Windows 下用稀疏文件优化大文件下载

之前有 Windows 用户反馈，下大文件的时候，刚开始下载速度一直是 0 B/s，打开任务管理器一看，磁盘倒是跑满了😂。

对于支持多连接下载的文件，Gopeed 会在下载前按文件大小预分配空间。往文件中间写数据时，如果前面还有一段没写过，**Windows 的 NTFS 文件系统会自动给这段空白补零**。在机械硬盘上，光是补零就可能把磁盘 IO 占满，这期间下载进度也就卡住了。

这次改成下载时用**稀疏文件**，中间空着的地方先不用填 0，等下完了再转回普通文件。感谢 `@b84330808`，他在 [PR #1858](https://github.com/GopeedLab/gopeed/pull/1858) 里用机械硬盘测了下，同样是两个连接下载 2 GB 的文件，前 30 秒里进度卡住的最长时间从 **13.8 秒降到了 0.1 秒**。

这么做的代价是文件在磁盘上可能会分散成更多碎片。跟每次下大文件都得先等半天比起来，我觉得还是值得的。

> Windows 其实还有个 [SetFileValidData](https://learn.microsoft.com/zh-cn/windows/win32/api/fileapi/nf-fileapi-setfilevaliddata)，预分配好文件空间后，用它就能跳过填 0 这一步。不过调用这个接口通常需要管理员权限。要不要专门在本机跑一个有管理员权限的常驻服务来做这件事，后面再看看。

### 高分屏和移动端 UI 优化

之前有小伙伴反馈，Gopeed 在 4K 屏上看着太小了。现在可以在「设置 → 界面 → 界面缩放」里把整个界面放大，最大能调到 150%。手机上也把字和按钮调大了些，看得更清楚，点起来也方便了。

感谢 [@xuqianhui1001](https://github.com/GopeedLab/gopeed/pull/1789) 的贡献。

### 其他更新

- 新建任务时可以选最近用过的下载目录，也可以设置自动弹出进度小窗。
- 任务失败的原因会保存下来，重启 Gopeed 也能查看。
- 桌面端支持全部下载完成后自动退出。Windows 和 macOS 还可以设置启动时最小化或者在后台运行。
- 支持按域名设置 HTTP 请求头，比如有些网站下载需要带上 `Referer`，现在配置一次就行了。
- BT 任务可以单独停止做种，保留已完成的任务和文件。

> 上面好几个功能都是 `@xuqianhui1001` 贡献的，另外感谢 `@sAchNMN` 和 `@x-labb` 分别实现了自动退出和启动方式设置。

### Bug 修复

- 修复部分网站下载的文件名乱码问题，光是处理文件名编码这次就合了好几个 PR。
- 已完成的 BT 任务恢复后会以只读方式做种，避免覆盖本地文件。
- 修复实际下载大小超过预估值时，进度提前显示 100% 的问题。

## Gopeed 开发生态升级

这次把 [Gopeed JS SDK](https://github.com/GopeedLab/gopeed-js/tree/v2.1.0) 整体重构了一遍，扩展打包也从老旧的 Webpack 换成了 **Rspack**，还专门写了个配套的 **Skill**，给 AI 当开发指南。

以后做 Gopeed 相关的开发，从写代码到跑测试，完全可以交给 AI 搞定了。**已经在用老版开发套件的小伙伴，强烈建议跟进一下。**

### 配套的开发指引 Skill

平时用 AI 写代码的同学可以装一下 [gopeed-dev](https://github.com/GopeedLab/gopeed-js/blob/v2.1.0/skills/gopeed-dev/SKILL.md)，从创建项目、适配网页按钮到测试下载都有对应的例子。

```sh
npx skills add GopeedLab/gopeed-js
```

比如前面那个 GitHub 扩展，改完懒加载就可以让 AI 帮忙测一下，只勾选 `pkg/base` 里的两个文件，看看最后是不是真的只下了这两个文件，目录结构有没有保留。

### 脚手架和自动化测试

装好上面的 CLI、Node.js 22.12 或更高版本和 pnpm，用 `create-gopeed-ext` 可以直接创建一个纯 JS 项目，习惯用 TypeScript 的同学可以选 Rspack + Biome 模板。

```sh
pnpm create gopeed-ext hello --template vanilla
cd gopeed-extension-hello
pnpm install
pnpm test
```

我觉得这次最实用的是最后一行。以前改完扩展，得打开 Gopeed，粘贴个链接，下载完再去目录里看下文件对不对。现在跑一下 `pnpm test`，[@gopeed/testing](https://github.com/GopeedLab/gopeed-js/tree/v2.1.0/packages/testing) 就能帮忙把这套流程走完。上面这个例子会实际下载一个 `hello.txt`，再校验内容是不是 `hello world`。

这里复用了接入 Gopeed API 的 [@gopeed/rest](https://github.com/GopeedLab/gopeed-js/tree/v2.1.0/packages/gopeed-rest)。平时在自己的应用里走 HTTP，跑测试时则通过标准输入输出跟 `gopeed host` 启动的本地内核通信，不用另外开客户端。

### 已有扩展怎么适配

想给网页加个下载按钮，可以参考下 B 站扩展的[锚点配置](https://github.com/GopeedLab/gopeed-js/blob/v2.1.0/skills/gopeed-dev/references/anchors.md)。在 `manifest.json` 的 `browser.anchors` 数组里加一项，精简后的配置大概是这样。

```json
{
  "id": "video",
  "urls": ["*://*.bilibili.com/video/*"],
  "title": "下载视频",
  "mode": "options",
  "mounts": [{ "selector": ".video-toolbar-container .video-toolbar-left", "placement": "right" }]
}
```

`urls` 匹配 B 站视频页，`mounts` 指定在播放器下方那组按钮的右边加个「下载视频」。点一下还是调用扩展原来的 `onResolve`，`mode` 填 `options` 就能在网页上选画质了。像 GitHub 仓库下载扩展这样需要勾选文件的，填 `picker` 就行。

想支持[文件列表按需加载](https://github.com/GopeedLab/gopeed-js/blob/v2.1.0/skills/gopeed-dev/references/lazy-files.md)，把原来一次性返回的 `files` 换成一个 `loadFiles` 方法就行了。`folderId` 指定要加载哪个目录，`cursor` 用来接着取下一页。两种方式可以单独用，也可以一起用。

```js
ctx.res = {
  async loadFiles({ folderId, cursor }) {
    return listDir(folderId, cursor) // 返回 { items, nextCursor }
  }
}
```

类型声明包 `gopeed` 也补上了这些新接口，升级到 2.1.0 就有代码提示了。

另外感谢 `@yhpop` 给内置的 [FFmpeg](https://github.com/GopeedLab/gopeed/pull/1720) 加上了格式转换、字幕和章节支持，现在扩展可以把字幕和章节信息直接写进视频文件里了。

### 从 Webpack 换到 Rspack

最后说下性能。换成 Rspack 后，拿 YouTube 扩展在 Apple M1 上跑了下，原来打个包要 33 秒，现在 1 秒都不到。

| 场景 | Webpack | Rspack | 提速 |
|---|---:|---:|---:|
| 生产构建 | 33.18 s | 0.90 s | **37 倍** |
| DEV 冷启动 | 14.32 s | 0.50 s | **28 倍** |
| DEV 模式热更新 | 170 ms | 36 ms | **4.7 倍** |

以前启动开发服务得等 14 秒多，现在半秒就起来了。改完代码按下保存，热更新也从 170 ms 缩短到了 36 ms。

> 热更新计时到最终扩展包写入完成，不包含 App 重新加载的时间。

## 后记

最近 Go 这边冒出来几个挺有意思的跨平台 UI 框架，比如 [MyGo](https://mygo.run/zh) 和 [NSGo](https://nsgo.dev/zh/)。Gopeed 的下载内核本来就是用 Go 写的，要是界面也能直接用 Go 写，以后改个功能就不用在 Go 和 Dart 之间来回切了。后面打算试试看，说不定哪天就把 Flutter 换掉了😂。

Gopeed 还没换，倒是我最近搓的另一个产品 **Goswarm** 已经用上了 NSGo。

[上一篇](/posts/gopeed-v200-release)说要分享下我的 AI 工作流，提到我现在上下班路上，掏出手机就能给电脑上的 Agent 派活，顺便看看它改了哪些代码。用的就是 Goswarm。

本来是想用 AI 帮我维护开源项目，结果我又自己写了个工具来管理这帮 Agent，属于是左脚踩右脚螺旋上升了😂。

接下来我会跟大家聊聊，我是怎么用 Goswarm 提高 AI 辅助开发效率的。感兴趣的小伙伴可以先玩玩。

[goswarm.ai](https://goswarm.ai) · [GitHub 源码](https://github.com/monkeyWie/goswarm)
