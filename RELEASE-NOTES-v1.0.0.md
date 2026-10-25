# Excαlibur v1.0.0

首个正式版本。Windows 主端 + Android 接收端，跨平台硬件监控。

## 下载

| 文件 | 说明 |
| --- | --- |
| `Excalibur-Setup-1.0.0.exe` | Windows 安装包（内置中继与隧道运行时，免装 Node） |
| `Excalibur-Portable-Windows-x64.zip` | 便携版，解压即用 |
| `Excalibur-android-1.0.0-release.apk` | Android 端（release 签名，versionCode 17） |

## ⚠️ Windows 10 用户必读

1. **先装 Microsoft Edge WebView2 Runtime**
   Win11 自带；Win10 通常没有，缺了会看到空白窗口。
   <https://developer.microsoft.com/microsoft-edge/webview2/>

2. **数据源组件（可选，但强烈建议）**
   温度 / 风扇 / 电压 / 功耗需要 AIDA64 或 HWiNFO64 在运行：
   - AIDA64 Extreme（30 天试用）：<https://www.aida64.com/downloads>
   - HWiNFO64（免费）：<https://www.hwinfo.com/download/>

   安装向导里有下载入口。装完后记得：
   - AIDA64：`文件 → 设置 → 外部应用程序 → 启用共享内存 · 允许写入共享内存`
   - HWiNFO：`设置 → 共享内存支持`

   两者都要**保持传感器页面/窗口打开**，否则读数会变成 `stale`。
   不装也能用：内置引擎会提供 CPU、内存、磁盘、网络、GPU 负载/温度/功耗/风扇。

## 本次包含

**Windows 主端**
- 原生解析 AIDA64 / HWiNFO64 共享内存（含中文版 GBK 标签），三级回退到内置引擎（WMI · PDH · NVML）
- 数据源优先级可选：自动 / AIDA64 / HWiNFO / 仅内置
- 磁盘活动时间（`PercentDiskTime`）与存储空间分开展示，占用 ≥90% 红色告警
- 全站 IEC 单位（GiB / TiB），与 Windows 属性一致
- 采样间隔可调（200–10000 ms，实时生效）；历史固定 1 Hz
- 内置中继 + Cloudflare 隧道：装完自动启动、开机自启、重启自恢复
- 深色 / 浅色主题；中 / 英 / 繁中（台·港）/ 日 五语言

**Android 接收端**
- 局域网直连（4 PIN）/ 配对码 / 设备 ID + 访问密码（4G·5G 可用）
- 同一套 iOS 风格界面，五语言即时切换
- 自适应图标、隐私说明、release 签名

## 已知限制

- 游戏帧率（RTSS）未包含在 1.0.0：依赖 RTSS 注入共享内存，对老游戏不稳定，避免展示不可靠数据
- Android 端暂无磁盘明细卡片（仅环形图显示容量占比），计划在后续版本补充
- 中继为自托管：默认使用内置中继 + 自建 Cloudflare 隧道，官方不提供公共服务器

## 安装

双击 `Excalibur-Setup-1.0.0.exe`，默认装到 `%LOCALAPPDATA%\Programs\Excαlibur`，无需管理员权限。
安装过程会先结束旧的 `node` / `cloudflared` 进程，避免文件占用。

卸载：控制面板或安装目录下的 `Uninstall.exe`（双击即可，不需要参数）。

## 校验

```
Excalibur-android-1.0.0-release.apk   SHA256 5000F898E038…（前 12 位）
```
