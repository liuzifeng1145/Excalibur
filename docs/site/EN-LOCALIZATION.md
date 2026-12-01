# 主站英文本地化规范（/en/ 镜像）

目标：`www.liuzifeng.top` 每个中文页面都有结构一致的英文镜像，路径为 `/en/` + 原路径
（`/alice/maze-no-9/` → `/en/alice/maze-no-9/`）。只翻译用户可见文本，不改布局、样式、
脚本结构。

## 硬性规则

1. **只写自己负责的 `docs/site/en/...` 文件**，不要修改中文页面、共享的 `lang.css` /
   `lang.js`、`sitemap.xml`；不要 commit、不要部署。
2. `<html lang="en">`；`<title>`、meta description、可见正文、`alt`、`placeholder`、
   `aria-label` 都要翻译。
3. 保留：产品名 `Excαlibur`、`GASW`、人名/曲名、版本号、URL、命令、代码、数字。
4. 链接一律保持站点根路径（`/images/...`、`/cards.css`、`/app.js`）；不要改成相对路径。
5. 语言切换已由中文页的 `/lang.css` + `/lang.js` 提供；EN 页 head 里保留这两行：
   ```html
   <link rel="stylesheet" href="/lang.css">
   <script src="/lang.js" defer></script>
   ```
   点击后脚本会自动去掉 `/en` 前缀回到中文页。
6. 在 EN 页 head 中加入：
   ```html
   <link rel="canonical" href="https://www.liuzifeng.top/en/<path>">
   <link rel="alternate" hreflang="zh-CN" href="https://www.liuzifeng.top/<path>">
   <link rel="alternate" hreflang="en" href="https://www.liuzifeng.top/en/<path>">
   <link rel="alternate" hreflang="x-default" href="https://www.liuzifeng.top/<path>">
   ```
   若原页已有 canonical，改指向 EN；根路径用 `/`，不要出现 `//`。
7. 复制中文页现有的 icon / manifest / OG 头部块；`og:url` 改为 EN 地址。
8. 中文页里的 `<script>` 若包含**用户可见文案**（例如 WIKI 条目、统计标签、筛选器），
   在 EN 页内翻译这些字符串；不要改变量名/字段名/接口路径。
9. 英文要自然、简洁，避免机翻腔；技术术语统一（agent = 代理/Agent，relay = 中继/relay）。
   优先复用 `apps/android/app/src/main/res/values-en/strings.xml` 里已有的官方英文名。
10. 不翻译代码注释、调试日志、`mailto:` 地址、外链 URL。

## 页面清单

### A 组（5 页）
- `index.html` → `en/index.html`
- `excalibur/index.html` → `en/excalibur/index.html`
- `WIKI/index.html` → `en/WIKI/index.html`
- `changelog/index.html` → `en/changelog/index.html`
- `404.html` → `en/404.html`

### B 组（7 页）
- `alice/index.html` → `en/alice/index.html`
- `alice/a-little-servant/index.html` → `en/alice/a-little-servant/index.html`
- `alice/apocalypse/index.html` → `en/alice/apocalypse/index.html`
- `alice/maze-no-9/index.html` → `en/alice/maze-no-9/index.html`
- `alice/pygmalion/index.html` → `en/alice/pygmalion/index.html`
- `alice/wonder-shaffen/index.html` → `en/alice/wonder-shaffen/index.html`
- `alice/edit/index.html` → `en/alice/edit/index.html`

### C 组（6 页）
- `bili/index.html` → `en/bili/index.html`
- `manosaba/index.html` → `en/manosaba/index.html`
- `stats/index.html` → `en/stats/index.html`
- `stats/cal/index.html` → `en/stats/cal/index.html`
- `revisions/index.html` → `en/revisions/index.html`
- `edit/index.html` → `en/edit/index.html`

## 验收

- 每个文件都能直接打开（同目录相对路径不出现）。
- `html lang`、title、canonical、hreflang、lang 切换脚本齐全。
- 页面无未翻译的中文残留（专有名词除外）。
- 用 `node tools/check-i18n.mjs` 检查路径/标签/本地资源；不要改动该脚本。
