# Excαlibur 1.1.0-beta

发布日期：2026-10-28
状态：**beta**（风扇调节与桌面小组件延后至 1.2）

## 下载

| 文件 | 大小 | 说明 |
| --- | --- | --- |
| `Excalibur-Setup-1.0.0.exe` | 77.8 MB | Windows 安装包（需管理员，内置中继与隧道） |
| `Excalibur-Portable-Windows-x64.zip` | 77.7 MB | 便携版，解压即用 |
| `Excalibur-android-1.1.0-beta-release.apk` | 22.4 MB | Android 端（release 签名） |

## 本版新增

### Android
- **磁盘活动时间卡**：`PercentDiskTime` 占用率 + 实时读写速率，≥90% 红色告警
- **存储空间卡**：已用 / 总量 / 可用，IEC 单位（GiB/TiB）
- **正在播放卡**：曲目 / 艺人 / 播放状态
- **媒体控制**：上一首 / 播放暂停 / 下一首（经 SMTC 控制 PC 端播放器）
- **应用内更新日志**：设置 → 关于 → 更新日志
- **鸿蒙黑体**（HarmonyOS Sans SC）全局字体

### Windows
- 安装向导可**选择界面语言**（简中 / 繁中台 / 繁中港 / English / 日本語），写入 `config.json`
- 安装向导新增 **MSI Afterburner** 下载直链
- 控制台「手机配对」新增**配对链接**与一键复制
- 控制台新增**检查更新**（GitHub Releases 数据源）

## 修复

- HWiNFO 中文传感器名乱码（GBK / UTF-16 / UTF-8 择优解码）
- 覆盖安装清空 `relay-data` 导致账户丢失
- 隧道配置丢失后公网 1033（`autostart.ps1` 自动重建 + 连接数自检）
- 双中继实例导致 `401 bad_signature`（新增单实例锁）

## 已知限制

- 风扇调节、桌面小组件在 1.2
- 二维码配对目前只有「配对链接 + 复制」，扫码在 1.1 后续小版本
- 中继需自行部署，官方不运营公共服务器

## 许可证

MIT
