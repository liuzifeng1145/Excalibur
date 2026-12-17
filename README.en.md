<div align="center">

<img src="docs/images/social-preview.en.png" width="100%" alt="Excαlibur">

# Excαlibur

**Cross-platform hardware telemetry · built with DeepSeek Harness**

[![Release](https://img.shields.io/badge/Release-v1.2-8B5CF6?style=flat-square)](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.2)
[![Windows](https://img.shields.io/badge/Windows-10%20%2F%2011-0078D6?style=flat-square&logo=windows&logoColor=white)](#download)
[![Android](https://img.shields.io/badge/Android-8.0%2B-3DDC84?style=flat-square&logo=android&logoColor=white)](#download)
[![Language](https://img.shields.io/badge/languages-5-22D3EE?style=flat-square)](#languages)
[![AI](https://img.shields.io/badge/AI%20code-100%25-F59E0B?style=flat-square)](#about)
[![License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

**See every heartbeat of your machine.**

[简体中文](README.md) | **English** | [日本語](README.ja.md)

[Download](#download) · [Features](#features) · [Screenshots](#screenshots) · [Languages](#languages) · [About](#about)

</div>

> Named after [Mili](https://space.bilibili.com/en/23340150)'s “Excαlibur”.
> The **α is the Greek letter Alpha (U+03B1)**, not the letter a; quote the command-line path (`"%LOCALAPPDATA%\Programs\Excαlibur"`).
> Site: <https://www.liuzifeng.top/excalibur/> · Site source / website README: [README-SITE.en.md](README-SITE.en.md).

---

## Screenshots

![Main UI · Overview](docs/images/desktop-overview.en.png)

> Chinese / Japanese screenshots: [README.md](README.md) / [README.ja.md](README.ja.md). Social preview images: `docs/images/social-preview.png` (default), `.en.png`, `.ja.png`.

## Download

Windows 10/11 and Android 8.0+. The Windows installer bundles its runtime — no Node install needed.

| Platform | File | Size | Gitee | GitHub |
| --- | --- | --- | --- | --- |
| Windows 10/11 | `Excalibur-Setup-1.2.exe` | 94.53 MiB | [Download](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-Setup-1.2.exe) | [Download](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-Setup-1.2.exe) |
| Windows portable | `Excalibur-Portable-1.2.zip` | 78.35 MiB | [Download](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-Portable-1.2.zip) | [Download](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-Portable-1.2.zip) |
| Android 8.0+ | `Excalibur-android-1.2.apk` | 22.72 MiB | [Download](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-android-1.2.apk) | [Download](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-android-1.2.apk) |
| Android history | `Excalibur-android-history.zip` | 60.62 MiB | [Download](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-android-history.zip) | [Download](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-android-history.zip) |
| Old versions | v1.0 / v1.1 | — | [v1.0](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.0) · [v1.1](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.1) | [v1.0](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.0) · [v1.1](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.1) |

- Hashes and full notes: [v1.2 Release](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.2) · [Gitee v1.2](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.2)
- The Windows installer requires administrator rights; unsigned builds may trigger SmartScreen
- v1.1 shipped Android only (same code base as 1.2); legacy notes: [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md)

## Features

- **One window, whole machine**: CPU / GPU / RAM / disk / network / fans / power / processes, layered readings instead of a wall of numbers
- **Truth-first data**: native parsing of AIDA64 / HWiNFO shared memory; automatic fallback to the built-in engine (WMI / PDH / NVML)
- **History curves**: CPU / GPU / RAM / temperature / network over time; no fabricated samples, no zero-filling
- **Processes & gaming**: sort by CPU / memory; recognize game frame rates (RTSS / source data)
- **Fan curves & media control**: NVML direct fan curve (optional Afterburner fallback); read Windows now-playing and control play / pause / next from the phone
- **Remote access**: LAN direct, pairing code, device ID + password — works over 4G/5G
- **Self-hosted relay & tunnel**: bundled relay + Cloudflare tunnel runtime; online right after install and self-healing after reboot
- **Android receiver**: native app; pair with the desktop and monitor remotely
- **AI code 100%**: built from scratch with DeepSeek Harness and verified on real hardware

## Languages

**5 interface languages**: Simplified Chinese, Traditional Chinese (Taiwan / Hong Kong), English, Japanese — with localized screenshots (Chinese / English / Japanese); desktop, Android and installer share the same language switch.

## About

This started from a late-night idea that I then took seriously: build a monitor in the spirit of iOS “Usage” — accurate data, a calm interface, not a dashboard mash-up. The name comes from Mili's “Excαlibur”.

**AI code 100%**, implemented from scratch by DeepSeek Harness and verified on real hardware.

Tribute to Mili's “Excαlibur”. Sensor ecosystem: AIDA64 (FinalWire) · HWiNFO64 (Martin Malík) · Tunnel: Cloudflare Tunnel.

## Repository & site

- Site source / website info: [README-SITE.en.md](README-SITE.en.md) · Site <https://www.liuzifeng.top/excalibur/>
- New main product (Windows / Android): [Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery) · [Gitee](https://gitee.com/liuzifeng114514/Ga1ahad-and-Scientific-Witchery)
- See the repository pages for Issues / Discussions / Releases

## Author

Same handle on Bilibili / Xiaoheihe: **我宣布个事叫我mc玩家**

| Platform | Homepage |
| --- | --- |
| Bilibili | [space.bilibili.com/en/1039201913](https://space.bilibili.com/en/1039201913) |
| Xiaoheihe | [xiaoheihe.cn/app/user/profile/61224411](https://www.xiaoheihe.cn/app/user/profile/61224411) |
| GitHub | [liuzifeng1145](https://github.com/liuzifeng1145) |
| Gitee | [liuzifeng114514](https://gitee.com/liuzifeng114514) |
| Main projects | [Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery) · [Excalibur](https://github.com/liuzifeng1145/Excalibur) |
| Feedback | [GitHub Issues](https://github.com/liuzifeng1145/Excalibur/issues) · [Gitee Issues](https://gitee.com/liuzifeng114514/Excalibur/issues) |

### Bilibili

![Bilibili profile: web and mobile](docs/images/authors/bilibili-app.en.png)

### Xiaoheihe

![Xiaoheihe profile: web and mobile](docs/images/authors/heihe-app.en.png)

## Licence

MIT License — see [LICENSE](LICENSE).
