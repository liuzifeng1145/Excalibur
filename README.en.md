# Excalibur · Ga1ahad and Scientific Witchery official site

[简体中文](README.md) | **English** | [日本語](README.ja.md)

> Source and deployment scripts for [www.liuzifeng.top](https://www.liuzifeng.top/): the Ga1ahad and Scientific Witchery product page, changelog, WIKI, derivative pages (alice / manosaba / excalibur / mc-up and more), and the live traffic statistics page.
>
> The legacy Excαlibur hardware-monitor 1.1 README is preserved as [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md); the current main software is [Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery).

## Site contents

- Home: `/` (Chinese), `/en/` (English), `/ja/` (Japanese)
- GASW product page: `/Ga1ahad-and-Scientific-Witchery/`, `/en/`, `/ja/`
- Changelog: `/changelog/`, `/en/changelog/`, `/ja/changelog/`
- Derivative pages: `alice/` (band and works), `manosaba/`, `excalibur/`, `mc-up/`, `bili/`, `edit/`, `stats/`, `WIKI/`, `audio/` (some pages have English/Japanese versions)
- Source: `docs/site/` (static pages and assets); `cloudflare/contrib-worker.js` (proposal submission / live statistics Worker)

## Live statistics semantics

`/stats/` reads `edit-api.liuzifeng.top/stats` (`cloudflare/contrib-worker.js`):

- **Total requests**: Cloudflare `requests` (HTML, assets, APIs — all requests)
- **Page views (PV)**: Cloudflare `pageViews` (HTML page loads)
- **Popular pages / countries**: only requests with `edgeResponseContentTypeName = "html"` and `edgeResponseStatus = 200`, matching PV (verified within <1%)
- If the page/country totals are far above PV, the stats page labels them “request counts” and shows an explanation; once the new Worker is live it switches back to “page views / visits” automatically

## Build and deploy

```powershell
# Static site lives in docs/site — edit in place
# Deploy to Cloudflare Pages (site.liuzifeng.top / www.liuzifeng.top)
powershell -ExecutionPolicy Bypass -File tools\deploy-cf.ps1

# Deploy the statistics/proposal Worker (needs a token with Workers Scripts:Edit; see cloudflare/wrangler.toml)
cd cloudflare
wrangler deploy
```

- Site files: `docs/site/`; deploy script: `tools/deploy-cf.ps1`; Worker: `cloudflare/contrib-worker.js`
- Uses the local `.tools` toolchain (wrangler under `%TEMP%\wr11`); Cloudflare credentials are never committed

## Links

- GASW repository (Gitee): <https://gitee.com/liuzifeng114514/Ga1ahad-and-Scientific-Witchery>
- GASW repository (GitHub): <https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery>
- GASW releases & downloads: <https://www.liuzifeng.top/Ga1ahad-and-Scientific-Witchery/>
- Privacy: [docs/PRIVACY.md](docs/PRIVACY.md)

## Licence

MIT License — see [LICENSE](LICENSE). Legacy Excαlibur content and third-party licences are in [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md) and [THIRD-PARTY.md](THIRD-PARTY.md).
