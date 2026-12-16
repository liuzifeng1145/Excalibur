# Excalibur · Ga1ahad and Scientific Witchery 官方站

**简体中文** | [English](README.en.md) | [日本語](README.ja.md)

> [www.liuzifeng.top](https://www.liuzifeng.top/) 的站点源码与部署脚本：Ga1ahad and Scientific Witchery 产品页、更新日志、WIKI、alice / manosaba / excalibur / mc-up 等衍生页面，以及实时访问统计。
>
> 旧版 Excαlibur 硬件监控软件 1.1 的介绍保留在 [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md)；当前主软件是 [Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery)。

## 站点内容

- 首页：`/`（中文）、`/en/`（English）、`/ja/`（日本語）
- GASW 产品页：`/Ga1ahad-and-Scientific-Witchery/`、`/en/`、`/ja/`
- 更新日志：`/changelog/`、`/en/changelog/`、`/ja/changelog/`
- 衍生页面：`alice/`（乐队与作品）、`manosaba/`、`excalibur/`、`mc-up/`、`bili/`、`edit/`、`stats/`、`WIKI/`、`audio/`（部分页面有英/日版本）
- 源码目录：`docs/site/`（静态页面与资源）；`cloudflare/contrib-worker.js`（提案提交 / 实时统计 Worker）

## 实时统计口径

`/stats/` 读取 `edit-api.liuzifeng.top/stats`（`cloudflare/contrib-worker.js`）：

- **总请求**：Cloudflare `requests`（HTML、资源、接口等全部请求）
- **页面浏览 PV**：Cloudflare `pageViews`（HTML 页面加载）
- **热门页面 / 来源国家地区**：只统计 `edgeResponseContentTypeName = "html"` 且 `edgeResponseStatus = 200` 的请求，与 PV 对齐（实测差 <1%）
- 统计页会在页面/国家合计明显大于 PV 时自动标注「请求次数」并显示口径说明；Worker 新版本生效后自动切回「页面浏览 / 访问次数」

## 构建与部署

```powershell
# 站点静态文件在 docs/site，直接修改即可
# 部署到 Cloudflare Pages（site.liuzifeng.top / www.liuzifeng.top）
powershell -ExecutionPolicy Bypass -File tools\deploy-cf.ps1

# 部署统计/提案 Worker（需要 Workers Scripts:Edit 权限的 token；见 cloudflare/wrangler.toml）
cd cloudflare
wrangler deploy
```

- 站点文件位于 `docs/site/`；部署脚本：`tools/deploy-cf.ps1`；Worker：`cloudflare/contrib-worker.js`
- 依赖本机 `.tools` 工具链（wrangler 在 `%TEMP%\wr11`）；Cloudflare 凭据不入库

## 相关链接

- GASW 主仓库（Gitee）：<https://gitee.com/liuzifeng114514/Ga1ahad-and-Scientific-Witchery>
- GASW 主仓库（GitHub）：<https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery>
- GASW 发布与下载：<https://www.liuzifeng.top/Ga1ahad-and-Scientific-Witchery/>
- 隐私说明：[docs/PRIVACY.md](docs/PRIVACY.md)

## 许可

MIT License，见 [LICENSE](LICENSE)。旧版 Excαlibur 内容与第三方组件许可见 [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md) 与 [THIRD-PARTY.md](THIRD-PARTY.md)。
