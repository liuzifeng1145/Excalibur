<div align="center">

<img src="docs/images/social-preview.png" width="100%" alt="Excαlibur">

# Excαlibur

**跨平台硬件监控 · 使用 DeepSeek Harness 制作**

[![Release](https://img.shields.io/badge/Release-v1.2-8B5CF6?style=flat-square)](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.2)
[![Windows](https://img.shields.io/badge/Windows-10%20%2F%2011-0078D6?style=flat-square&logo=windows&logoColor=white)](#下载)
[![Android](https://img.shields.io/badge/Android-8.0%2B-3DDC84?style=flat-square&logo=android&logoColor=white)](#下载)
[![Language](https://img.shields.io/badge/语言-5-22D3EE?style=flat-square)](#多语言)
[![AI](https://img.shields.io/badge/AI%20代码-100%25-F59E0B?style=flat-square)](#关于这个软件)
[![License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

**把机器的每一次心跳，看清楚。**

[简体中文](README.md) | [English](README.en.md) | [日本語](README.ja.md)

**下载** · [功能](#功能) · [截图](#界面) · [多语言](#多语言) · [关于](#关于这个软件)

</div>

> 名字来自 [Mili](https://space.bilibili.com/23340150) 的《Excαlibur》。
> 这里的 **α 是希腊字母 Alpha（U+03B1）**，不是字母 a；命令行路径建议用引号形式（`"%LOCALAPPDATA%\Programs\Excαlibur"`）。
> 官网：<https://www.liuzifeng.top/excalibur/> · 站点源码与 README 见 [README-SITE.md](README-SITE.md)。

---

## 界面

![主界面 · 概览](docs/images/desktop-overview.png)

![传感器](docs/images/view-sensors.png)
![历史](docs/images/view-history.png)

![进程](docs/images/view-processes.png)
![数据源](docs/images/view-sources.png)

![设置](docs/images/view-settings.png)

> English / 日本語 界面截图在 [README.en.md](README.en.md) / [README.ja.md](README.ja.md)；社交预览图：`docs/images/social-preview.png`（另外提供 `.en.png` / `.ja.png`）。

## 下载

Windows 10/11 与 Android 8.0+。Windows 安装包自带运行时，无需安装 Node。

| 平台 | 文件 | 大小 | Gitee | GitHub |
| --- | --- | --- | --- | --- |
| Windows 10/11 | `Excalibur-Setup-1.2.exe` | 94.53 MiB | [下载](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-Setup-1.2.exe) | [下载](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-Setup-1.2.exe) |
| Windows 便携版 | `Excalibur-Portable-1.2.zip` | 78.35 MiB | [下载](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-Portable-1.2.zip) | [下载](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-Portable-1.2.zip) |
| Android 8.0+ | `Excalibur-android-1.2.apk` | 22.72 MiB | [下载](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-android-1.2.apk) | [下载](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-android-1.2.apk) |
| Android 历史版本 | `Excalibur-android-history.zip` | 60.62 MiB | [下载](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-android-history.zip) | [下载](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-android-history.zip) |
| 历史版本 | v1.0 / v1.1 | — | [v1.0](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.0) · [v1.1](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.1) | [v1.0](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.0) · [v1.1](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.1) |

- SHA-256、更新说明见 [v1.2 Release](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.2) 与 [v1.2 Gitee Release](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.2)
- Windows 端需要管理员权限安装；无签名时 SmartScreen 可能提示
- v1.1 未单独发布 Windows 安装包（与 1.2 同源代码），提供 Android 1.1.0 构建；旧版说明保留在 [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md)

## 功能

- **一窗掌握全机**：CPU / GPU / 内存 / 磁盘 / 网络 / 风扇 / 功耗 / 进程，分层读数而非堆数字
- **数据只信真源**：原生解析 AIDA64 / HWiNFO 共享内存；两者都没有时自动回退内置引擎（WMI / PDH / NVML）
- **历史曲线**：CPU / GPU / 内存 / 温度 / 网络，按时间保留；不伪造、不补零
- **进程与游戏**：按 CPU / 内存排序；识别游戏帧率，RTSS / 源数据
- **风扇曲线与媒体控制**：NVML 直写风扇曲线（可选 Afterburner 回退）；读取 Windows 正在播放，手机端播放 / 暂停 / 切歌
- **出门在外也能看**：局域网直连、配对码、设备 ID + 密码，4G/5G 均可连
- **自建中继与隧道**：内置中继与 Cloudflare 隧道运行时，装完即上线，重启自恢复
- **Android 接收端**：原生 App，与桌面端配对后远程查看
- **AI 代码 100%**：由 DeepSeek Harness 从零实现并通过真机验证

## 多语言

界面支持 **5 种语言**：简体中文、繁體中文（台灣 / 香港）、English、日本語。  
截图也按语言提供（中文 / English / 日本語）；桌面端、Android、安装器使用同一套语言切换。

## 关于这个软件

我做出这个软件起因也是灵机一动，然后就认真了。之后做了对标 Usage 的监控软件 Excαlibur；名字来自 Mili 的《Excαlibur》——拔剑之前，先把机器的每一次心跳看清楚。界面参考 iOS「用量 / Usage」的观感：数据要准，界面要静，不要像个仪表盘大杂烩。

**AI 代码含量 100%**，由 DeepSeek Harness 从零实现并通过真机验证。

致敬 Mili《Excαlibur》。传感器生态：AIDA64（FinalWire）· HWiNFO64（Martin Malík）· 隧道：Cloudflare Tunnel。

## 仓库与站点

- 站点源码 / 官网说明：[README-SITE.md](README-SITE.md) · 官网 <https://www.liuzifeng.top/excalibur/>
- 新主软件（Windows / Android）：[Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery) · [Gitee 主仓库](https://gitee.com/liuzifeng114514/Ga1ahad-and-Scientific-Witchery)
- Discussions / Issues / Releases 见仓库页面

## 作者

B 站 / 小黑盒 同名账号：**我宣布个事叫我mc玩家**

| 平台 | 主页地址 |
| --- | --- |
| 哔哩哔哩 | [space.bilibili.com/1039201913](https://space.bilibili.com/1039201913) |
| 小黑盒 | [xiaoheihe.cn/app/user/profile/61224411](https://www.xiaoheihe.cn/app/user/profile/61224411) |
| GitHub | [liuzifeng1145](https://github.com/liuzifeng1145) |
| Gitee | [liuzifeng114514](https://gitee.com/liuzifeng114514) |
| 主要项目 | [Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery) · [Excalibur](https://github.com/liuzifeng1145/Excalibur) |
| 问题反馈 | [GitHub Issues](https://github.com/liuzifeng1145/Excalibur/issues) · [Gitee Issues](https://gitee.com/liuzifeng114514/Excalibur/issues) |

### 哔哩哔哩

![哔哩哔哩个人主页：网页版与手机版](docs/images/authors/bilibili-app.zh.png)

### 小黑盒

![小黑盒个人主页：网页版与手机版](docs/images/authors/heihe-app.zh.png)

## 许可

MIT License，见 [LICENSE](LICENSE)。
