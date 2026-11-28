# SEO 提交清单 · liuzifeng.top

> 站点：https://www.liuzifeng.top/
> Sitemap：https://www.liuzifeng.top/sitemap.xml（14 条 URL）
> 生成日期：2026-11-28

---

## 0. 站点侧已就绪（无需操作，仅核对）

| 项 | 状态 | 位置 |
| --- | --- | --- |
| `sitemap.xml` | ✅ 已上线 | `/sitemap.xml` |
| `robots.txt`（含 Sitemap 行） | ✅ 已上线 | `/robots.txt` |
| 每页 `<link rel="canonical">` | ✅ | 各页 head |
| 每页 `<meta name="description">` | ✅ 主要页面 | 各页 head |
| 泛 WIKI 页 JSON-LD（CollectionPage） | ✅ | `/WIKI/` |
| 编辑页 / 提案接口不被收录 | ✅ | robots.txt 屏蔽 |
| 404 自定义页 | ✅ | Cloudflare Pages |

核对命令：

```bash
curl -sI https://www.liuzifeng.top/sitemap.xml   | head -3
curl -s  https://www.liuzifeng.top/robots.txt
curl -s  https://www.liuzifeng.top/WIKI/ | grep -o 'application/ld+json'
```

---

## 1. Google Search Console

1. 打开 <https://search.google.com/search-console>
2. 「添加资源」→ 选 **网址前缀** → 填 `https://www.liuzifeng.top/`
3. 验证方式选 **DNS 记录**（Cloudflare 已有域名，最快）：
   - 复制 GSC 给的 TXT 值
   - Cloudflare → DNS → 添加记录 `TXT` / 名称 `@` / 内容粘贴
   - 回 GSC 点「验证」（通常 1–5 分钟生效）
4. 左侧「索引 → 站点地图」→ 提交 `sitemap.xml`
5. 左侧「网址检查」→ 输入 `https://www.liuzifeng.top/WIKI/` → 请求编入索引
   - 对首页、`/excalibur/`、`/manosaba/`、`/alice/` 各做一次

预期：1–7 天开始收录，抓取状态可在「网页」报表看。

---

## 2. Bing Webmaster Tools

1. 打开 <https://www.bing.com/webmasters>
2. 「添加网站」→ 填 `https://www.liuzifeng.top/`
3. 验证：可直接选「从 GSC 导入」（选上一步已验好的资源，最省事）
4. 「Sitemaps」→ 提交 `https://www.liuzifeng.top/sitemap.xml`
5. 「URL 提交」→ 手动提交 5 个主要页面

Bing 索引会同步给 DuckDuckGo 等，值得做一次。

---

## 3. 百度搜索资源平台

1. 打开 <https://ziyuan.baidu.com/site/>
2. 「添加网站」→ `https://www.liuzifeng.top/`
3. 验证方式选 **CNAME** 或 **文件验证**：
   - 文件验证：下载 `baidu_verify_xxx.html` → 放到 `docs/site/` 根目录 → 部署 → 点验证
   - CNAME 验证：Cloudflare DNS 加 `Baidu_verify` 记录
4. 「普通收录 → sitemap」→ 提交 `sitemap.xml`
5. 「普通收录 → 手动提交」→ 每天可提交少量 URL（首页优先）

注意：百度对新站收录慢（2–4 周），且对 Cloudflare 回源的站点抓取不稳；
若长期不收录，可在「抓取诊断」里看是否 522/超时。

---

## 4. 其他可选入口

| 平台 | 操作 | 价值 |
| --- | --- | --- |
| Yandex Webmaster | 提交 sitemap | 俄语区/国际流量 |
| IndexNow（Bing/Yandex 通用协议） | 用 key 文件 + POST 推送 | 新内容秒级通知 |
| Cloudflare Web Analytics |  dashboard 开启 | 看真实来源与停留 |
| Gitee 仓库 README | 指向站点 | 反向链接 |

---

## 5. 提交后的核对节奏

| 时间 | 检查项 |
| --- | --- |
| 当天 | GSC/Bing 抓取状态是否「已发现」 |
| 3 天后 | 首页是否进索引；sitemap 是否「已读取」 |
| 1 周后 | 主要页面收录数；有无「已发现但未编入索引」 |
| 2 周后 | 百度是否开始收录；搜索 `site:liuzifeng.top` |
| 每月 | sitemap 与实际 URL 数是否一致（新增页面要更新） |

---

## 6. 常见坑

- **canonical 与 sitemap 不一致** → 收录被合并，务必同一 URL 形式（带/不带尾斜杠统一）。
- **页面靠 JS 生成正文**：本站在静态 HTML 里就有正文，Google 可解析；但表单类页面（`/edit/`）不该被索引，robots 已屏蔽。
- **Cloudflare 缓存 HTML**：更新后若抓取到旧版本，在 CF 里对 `*.html` 做一次 Purge。
- **大量重定向**：`/wiki/ → /WIKI/` 已 301，保持单一规范地址，不要新增同名重复页。
- **别堆关键词**：本站在做的是资料站，靠结构与引用资料得分，不靠关键词密度。

---

## 7. 每次新增内容后的固定动作

```bash
# 1. 新增页面后更新 sitemap
python tools/gen_sitemap.py        # 若尚未抽成脚本，手动编辑 sitemap.xml

# 2. 部署
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\deploy-cf.ps1

# 3. 验证新 URL 可访问
curl -s -o /dev/null -w "%{http_code}\n" https://www.liuzifeng.top/新路径/

# 4. （可选）向 IndexNow 推送
curl -X POST "https://api.indexnow.org/indexnow" \
     -H "Content-Type: application/json" \
     -d '{"host":"www.liuzifeng.top","key":"<你的key>","urlList":["https://www.liuzifeng.top/新路径/"]}'
```

---

*本清单为操作手册，不含自动执行脚本；索引结果以各平台后台实际数据为准。*
