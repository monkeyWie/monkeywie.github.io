#!/usr/bin/env node

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import clipboardy from 'clipboardy'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 获取命令行参数
const postSlug = process.argv[2]

if (!postSlug) {
  console.error('请提供文章名称参数，例如：npm run copy -- xxx')
  process.exit(1)
}

// 构建本地 markdown 文件路径，优先 .md，其次 .mdx
const postsDir = path.join(__dirname, '..', 'src', 'content', 'posts')
const mdPath = path.join(postsDir, `${postSlug}.md`)
const mdxPath = path.join(postsDir, `${postSlug}.mdx`)
const sourcePath = fs.existsSync(mdPath) ? mdPath : mdxPath

// 检查文件是否存在
if (!fs.existsSync(sourcePath)) {
  console.error(`文件不存在: ${mdPath}（也没有同名 .mdx）`)
  process.exit(1)
}

// 读取 markdown 文件内容
let content = fs.readFileSync(sourcePath, 'utf-8')

console.log(`正在处理文章: ${postSlug}`)

// 构建博客文章 URL
const blogUrl = `https://monkeywie.cn/posts/${postSlug.replaceAll('.', '')}`

console.log(`访问博客地址: ${blogUrl}`)

// 使用 fetch 获取博客页面内容
let htmlContent
try {
  const response = await fetch(blogUrl)
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }
  htmlContent = await response.text()
} catch (error) {
  console.error('获取博客页面失败:', error.message)
  process.exit(1)
}

// 只取正文中的图片和视频，避免把页脚的二维码算进去。
const article = htmlContent.match(/<article\b[^>]*data-pagefind-body[^>]*>([\s\S]*?)<\/article>/i)?.[1] ?? htmlContent

// 视频地址以博客页面为准：.mdx 里视频是 import 进来的，源文件中只有变量名；
// .md 里写的根路径也一并换成绝对地址。视频和属性都按名字一一对应。
const videoRegex = /<video\b[^>]*>[\s\S]*?<\/video>/gi
const urlAttrRegex = /\s(src|poster|href)\s*=\s*(\{[^}]*\}|"[^"]*"|'[^']*')/gi
const sourceVideos = [...content.matchAll(videoRegex)]
const siteVideos = [...article.matchAll(videoRegex)]
if (sourceVideos.length !== siteVideos.length) {
  console.warn(`警告: Markdown 视频(${sourceVideos.length})与博客视频(${siteVideos.length})数量不匹配`)
}
for (let i = sourceVideos.length - 1; i >= 0; i--) {
  const urls = {}
  for (const [, name, url] of (siteVideos[i]?.[0] ?? '').matchAll(/\s(src|poster|href)\s*=\s*"([^"]*)"/gi)) {
    urls[name] ??= new URL(url, blogUrl).href
  }
  const next = sourceVideos[i][0].replace(urlAttrRegex, (attr, name, value) => {
    if (urls[name]) return attr.replace(value, () => `"${urls[name]}"`)
    // 页面上没找到这个视频时，退回只补全根路径的写法
    return attr.replace(/^(\s(?:src|poster|href)\s*=\s*)(["'])(\/(?!\/)[^"']*)\2/i, (_, head, quote, url) => `${head}${quote}${new URL(url, blogUrl).href}${quote}`)
  })
  content = content.slice(0, sourceVideos[i].index) + next + content.slice(sourceVideos[i].index + sourceVideos[i][0].length)
}

const imgRegex = /<img[^>]+src=["'](\/_astro\/[^"']+)["'][^>]*>/g
const astroUrls = []
let match

while ((match = imgRegex.exec(article)) !== null) {
  astroUrls.push(match[1])
}

console.log(`找到 ${astroUrls.length} 个图片链接`)

// 匹配 markdown 中的图片语法 ![](xxx)
const mdImgRegex = /!\[[^\]]*\]\(([^)]+)\)/g
const mdImages = []
let mdMatch

while ((mdMatch = mdImgRegex.exec(content)) !== null) {
  mdImages.push({
    full: mdMatch[0],
    url: mdMatch[1],
    index: mdMatch.index,
  })
}

console.log(`Markdown 中找到 ${mdImages.length} 个图片`)

// 按顺序替换图片 URL
if (mdImages.length !== astroUrls.length) {
  console.warn(
    `警告: Markdown 图片数量(${mdImages.length})与博客图片数量(${astroUrls.length})不匹配`,
  )
}

// 从后往前替换，避免索引问题
for (let i = mdImages.length - 1; i >= 0; i--) {
  if (i < astroUrls.length) {
    const mdImg = mdImages[i]
    const fullUrl = `https://monkeywie.cn${astroUrls[i]}`
    const newImgSyntax = `![](${fullUrl})`

    content =
      content.substring(0, mdImg.index) +
      newImgSyntax +
      content.substring(mdImg.index + mdImg.full.length)

    console.log(`替换第 ${i + 1} 个图片:`)
    console.log(`  原始: ${mdImg.url}`)
    console.log(`  新链接: ${fullUrl}`)
  }
}

// 复制到剪贴板
await copyToClipboard(content)

console.log('\n✓ 处理完成！内容已复制到剪贴板')

/**
 * 复制文本到剪贴板（跨平台）
 */
async function copyToClipboard(text) {
  try {
    await clipboardy.write(text)
  } catch (error) {
    console.error('复制到剪贴板失败:', error.message)
    console.log('\n处理后的内容：')
    console.log('---')
    console.log(text)
    console.log('---')
  }
}
