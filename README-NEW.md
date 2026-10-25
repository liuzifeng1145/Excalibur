# Excαlibur

**跨平台硬件监控 · 使用 DeepSeek Harness 制作**

> Windows 主端 + Android 接收端的硬件遥测。
> 名字来自 [Mili](https://space.bilibili.com/23340150) 的《Excαlibur》——拔剑之前，先把机器的每一次心跳看清楚。

<p align="center">
  <img src="docs/images/desktop-overview.png" width="880" alt="Excαlibur 桌面控制台">
</p>

<p align="center">
  <img src="docs/images/mobile-overview.png" width="250" alt="手机端概览">
  <img src="docs/images/view-sensors.png" width="250" alt="传感器">
  <img src="docs/images/view-history.png" width="250" alt="历史">
</p>

## 关于这个软件

我做出这个软件起因也是灵机一动，然后就认真了。

之后我就搞了对标 Usage 的监控软件，那就是 Excαlibur。我取这个名字也是因为喜欢 [Mili](https://space.bilibili.com/23340150) 的曲子《Excαlibur》才取的名字。

界面参考的是 iOS「用量 / Usage」那种观感——数据要准，界面要静，不要像个仪表盘大杂烩。所以它有一个常驻托盘的 Windows 程序，和一个 iOS 风格的 Android 接收端。

**AI 代码含量 100%**，由 DeepSeek Harness 从零实现并通过真机验证。

## 功能

**Windows 主端**
- 原生解析 **AIDA64 / HWiNFO64** 共享内存（含中文版 GBK 标签），三级回退到内置引擎（WMI · PDH · NVML）
- 数据源优先级可选：自动 / 优先 AIDA64 / 优先 HWiNFO / 仅内置
- **磁盘活动时间**（`PercentDiskTime`）与**存储空间**分开展示，占用 ≥90% 红色告警
- 全站 IEC 单位（GiB / TiB），与 Windows 属性一致
- 采样间隔可调（200–10000 ms，实时生效）；历史固定 1 Hz
- 内置中继 + Cloudflare 隧道：装完自动启动，开机自启，重启自恢复
- 深色 / 浅色主题；中 / 英 / 繁中（台·港）/ 日 五语言

**Android 接收端**
- 局域网直连（4 位 PIN）/ 配对码 / 设备 ID + 访问密码（4G·5G 可用）
- 同一套 iOS 风格界面，五语言切换即时生效
- 自适应图标、隐私说明、release 签名

## 下载

| 文件 | 说明 |
| --- | --- |
| `Excalibur-Setup-1.0.0.exe` | Windows 安装包（内置中继与隧道运行时，免装 Node） |
| `Excalibur-Portable-Windows-x64.zip` | 便携版，解压即用 |
| `Excalibur-android-1.0.0-release.apk` | Android 端（release 签名） |

## ⚠️ Windows 10 用户请注意

装之前先确认这两件事，否则可能看到空白窗口或拿不到温度数据：

1. **Microsoft Edge WebView2 Runtime**
   Win11 自带；**Win10 通常没有**，需要先装：
   <https://developer.microsoft.com/microsoft-edge/webview2/>
   没有它时程序会提示并退回浏览器模式（功能可用，但不在独立窗口里）。

2. **数据源组件（可选，但强烈建议）**
   温度 / 风扇 / 电压 / 功耗这些细项，需要下面任一软件在运行：
   - **AIDA64 Extreme**（30 天试用）→ <https://www.aida64.com/downloads>
   - **HWiNFO64**（免费）→ <https://www.hwinfo.com/download/>

   安装向导里有一键入口；装完后在它们的设置里开启：
   - AIDA64：`文件 → 设置 → 外部应用程序 → 启用共享内存 · 允许写入共享内存`
   - HWiNFO：`设置 → 共享内存支持`
   并**保持传感器窗口/页面开着**，否则读数会变成 `stale`。

   不装也能用：内置引擎会给出 CPU 占用、内存、磁盘、网络、GPU 负载/温度/功耗/风扇。

## 快速开始

1. 装 Windows 端 → 打开 Excαlibur（窗口即控制台，关掉缩到托盘）
2. 手机与电脑同一 Wi-Fi：控制台「数据源」页有 PIN 与 `ws://…` 地址，手机端选「局域网直连」填入
3. 想在外网看：控制台「云端中继」创建本地账户 → 生成配对码 / 设设备密码
4. 手机端「远程访问」输入设备 ID + 密码即可（走 4G 也行）

## 架构

```
Android (Compose)  ←ws/https→  Windows Agent (net48)
                                  ├─ AIDA64 共享内存
                                  ├─ HWiNFO 共享内存
                                  └─ 内置引擎（WMI · PDH · NVML）
                                        ↑
                              中继 relay（Node，零依赖，可自托管）
```

- 中继是**可选的**，且**由你自己部署**；官方不运营任何公共服务器
- 不采集文件、剪贴板、摄像头、位置、账号密码，也没有任何统计/广告 SDK

## 更新计划

1. 折叠屏适配
2. 增加鸿蒙版

（敬请期待）

## 作者

**我宣布个事叫我mc玩家** —— B 站 / 小黑盒 同名账号。

| 平台 | 主页 |
| --- | --- |
| 哔哩哔哩 | <https://space.bilibili.com/1039201913> |
| 小黑盒 | <https://www.xiaoheihe.cn/app/user/profile/61224411> |
| 问题反馈 | [Issues](https://github.com/dasabi114514/Excalibur/issues) |

### 哔哩哔哩

<p align="center">
  <img src="docs/images/authors/bilibili-app.png" width="860" alt="哔哩哔哩个人主页：网页版与 APP 手机版">
</p>

### 小黑盒

<p align="center">
  <img src="docs/images/authors/heihe-app.png" width="860" alt="小黑盒个人主页：网页版与 APP 手机版">
</p>

## 致谢

- 命名与灵感：[Mili](https://space.bilibili.com/23340150)《Excαlibur》（B 站官方账号）
- 传感器生态：AIDA64（FinalWire）、HWiNFO64（Martin Malík）
- 隧道：[Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps)

---

<p align="center">Excαlibur · 致敬 [Mili](https://space.bilibili.com/23340150)《Excαlibur》</p>
