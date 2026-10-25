# Excαlibur

> Windows 主端 + Android 接收端的跨平台硬件监控。
> 名字来自 Mili 的《Excαlibur》——「拔剑之前，先把机器的每一次心跳看清楚」。

<p align="center">
  <img src="docs/images/desktop-overview.png" width="880" alt="Excαlibur 桌面控制台">
</p>

<p align="center">
  <img src="docs/images/mobile-overview.png" width="248" alt="手机端概览">
  <img src="docs/images/view-sensors.png" width="248" alt="传感器">
  <img src="docs/images/view-history.png" width="248" alt="历史">
</p>

## 它是什么

* **Windows 主端**：一个正经的桌面程序——双击安装、开始菜单图标、独立窗口（WebView2 内嵌控制台）、常驻托盘，采集 CPU / GPU / 内存 / 磁盘 / 网络 / 风扇 / 电压 / 功耗 / 进程。
* **数据源优先级**：AIDA64 → HWiNFO → 内置原生引擎。前两者的共享内存由 Excαlibur **原生解析**，不装插件、不改注册表；都不在时用 WMI · PDH · NVML 自动兜底，绝不空转。
* **手机端**：Android（Jetpack Compose），iOS 观感的深色/浅色双主题，局域网 PIN 直连或账号登录经中继远程查看。
* **零注册登录（默认）**：中继上用「本地账户 + 6 位配对码」——像米家一样建一次账号，手机输配对码就绑上；**不需要任何平台注册、备案或审核**。
* **可选第三方登录**：Microsoft 账户（设备代码流，零回调）、QQ、微信扫码，想用再配。见 [docs/ACCOUNTS.md](docs/ACCOUNTS.md)。
* **两种链路**：
  * 局域网直连：`ws://<内网IP>:8899`，4 位 PIN（10 分钟轮换），零配置。
  * 云端中继：自建 relay（Node，零依赖）+ 账号登录（微软 / QQ / 微信），出门在外也能看。

## 快速开始（3 分钟）

1. 双击 `Excalibur-Setup-1.0.0.exe` 安装（默认装到 `%LOCALAPPDATA%\Programs\Excαlibur`，不需要管理员权限）。
2. 从开始菜单或桌面打开 **Excαlibur**，控制台直接开在应用窗口里（独立窗口、深色标题栏、无浏览器地址栏）；关掉窗口就缩到托盘继续采集。

<p align="center"><img src="docs/images/desktop-gui.png" width="880" alt="Excαlibur 应用窗口"></p>
3. 想拿到温度/风扇/电压/功耗：装 AIDA64 或 HWiNFO，按 [docs/DATA-SOURCES.md](docs/DATA-SOURCES.md) 打开共享内存；不想装也能用内置引擎（CPU 占用、内存、磁盘、网络、GPU 负载/温度/功耗/风扇都来自 NVML）。
4. 手机与电脑同一 Wi-Fi：控制台「数据源」页有 PIN 与 `ws://…` 地址，Android 端选「局域网直连」填进去即可。
5. 在外查看：部署中继（`cd apps/relay && node src/server.mjs`，默认 `AUTH=local`）→ 控制台「数据源 → 云端中继」创建本地账户 → 生成 6 位配对码 → 手机端输入配对码即可。全程无需任何第三方账号。见 [docs/RELAY.md](docs/RELAY.md)、[docs/ACCOUNTS.md](docs/ACCOUNTS.md)。

## 架构

```
┌───────────────────────────┐        ┌────────────────────────────┐
│  Android 端 (Compose)     │        │  Windows Agent (net48)     │
│  设备列表 / 概览 / 传感器 │◄──ws──►│  SensorHub ─┬─ AIDA64 SM    │
│  进程 / 历史 / 设置       │        │             ├─ HWiNFO SM    │
└────────────┬──────────────┘        │             └─ Native      │
             │                       │  Web 控制台 / 托盘 / 自启   │
             │  wss                  └────────────┬───────────────┘
      ┌──────▼───────┐                            │ wss
      │ relay (Node) │◄───────────────────────────┘
      │ MS 设备代码  │   JWT / 设备令牌 / 24h 缓存
      └──────────────┘
```

* 协议：单文件契约 [packages/protocol/PROTOCOL.md](packages/protocol/PROTOCOL.md)（WebSocket 消息 + REST + 直连握手）。
* 设计语言：令牌与规范见 [packages/design/DESIGN.md](packages/design/DESIGN.md)（Web 与 Android 共用一套间距/色彩/动效）。
* 端口：8899（HTTP + WS）。数据目录 `%LOCALAPPDATA%\Excalibur`（`EXCALIBUR_DATA_DIR` 可改）。

## 目录

```
apps/windows-agent     C# (net48) 采集端 + WinForms/WebView2 桌面窗口，build.ps1 一条命令出 exe
installer              C# 编写的安装向导（内嵌 payload，自带卸载程序）
apps/android           Kotlin + Compose 接收端，build.ps1 一条命令出 APK
apps/relay             Node 20+ 零依赖中继（设备代码登录、设备绑定、24h 缓存）
packages/protocol      协议契约（唯一定义来源）
packages/design        设计令牌与组件规范
tools/                 打包、CDP 截图、共享内存夹具、fixtures
docs/                  数据源、中继、Android、排错
```

## 数据可信度

界面右下角与会话里的 `sources` 字段会告诉我们每个指标来自哪里：

* `source` 为 `aida64` / `hwinfo` / `native`，并且只有 **Live** 的数据源参与计算；
* AIDA64 已退出但注册表仍有残留值时，状态显示「已过期」，读数不会进入指标（避免拿旧温度骗人）；
* 指标按字段回落：例如 CPU 温度缺失会尝试 HWiNFO，再不行就显示「启用温度源」引导而不是伪造数据。

## 交付物

| 文件 | 说明 |
| --- | --- |
| `dist/Excalibur-Setup-1.0.0.exe` | **Windows 安装包**：带界面的安装向导、开始菜单/桌面快捷方式、卸载程序、开机自启选项；内置 WebView2 运行时检测 |
| `dist/Excalibur-Portable-Windows-x64.zip` | 便携版：解压后直接运行 `Excalibur.Agent.exe`，配置写在程序目录（U 盘可用） |
| `dist/Excalibur-android.apk` | Android 接收端，debug 签名，`adb install -r` 可装 |

安装包界面：

<p align="center"><img src="docs/images/installer.png" width="520" alt="Excαlibur 安装程序"></p>

### 系统要求

* Windows 10 1809+ / Windows 11（x64）
* .NET Framework 4.8（Win10 1809+ 与 Win11 自带）
* Microsoft Edge WebView2 Runtime（Win11 自带；Win10 若缺失，安装后首次启动会给出下载引导，也可退回浏览器模式）

## 验证记录

在本机（Xeon E5-2696 v2 / RTX 2080 / Windows 11 29648）实测：

* **Web 控制台**：7 个页面截图（见上方与 `docs/images/`），真实数据驱动；WS 断线重连、PIN 鉴权、历史曲线均验证。
* **AIDA64 解析**：用合成共享内存夹具（`tools/fixtures.py`）喂入已知值，`--selftest` 得到 `primary=aida64`、86 个读数，`--dump` 的 `metrics` 与夹具一致（CPU 61 °C / GPU 热点 62 °C / 风扇 1520 RPM / CPU 封装功耗 95.2 W）。
* **HWiNFO 解析**：同一夹具产出 12 条读数，`source hwinfo Live`。
* **原生引擎**：无第三方软件时 `primary=native`，54 个读数（24 线程占用、GPU 负载/温度/功耗/风扇、磁盘、网络、进程）。
* **中继**：`node --test test/` 88 项全绿；`agent → relay → viewer` 实测收到 `snapshot` + 实时 `tick`（`tools/relay-viewer-test.mjs`）。
* **账号渠道**：本地账户 + 配对码走通「中继建号 → 电脑生成配对码 → 手机兑换 → 拿到 JWT → `/me`」，且中继重启后仍可登录（`test/local.test.mjs`）；Microsoft 设备代码流按 mock authority 覆盖；QQ / 微信扫码走本地 mock 授权服务器跑通全链路（`test/providers.test.mjs`）。
* **Android**：`gradle :app:testDebugUnitTest` 26 项全绿；APK 经 `aapt2 dump badging` 校验（`cn.excalibur.monitor` / minSdk 26 / targetSdk 34 / label `Excαlibur`）。

**未在本机跑通的部分（如实说明）**：Microsoft 设备代码登录只在中继测试里用 mock authority 覆盖（真实登录需要你自己的 Entra 应用注册，见 [docs/RELAY.md](docs/RELAY.md)）；本机无 Android 设备也无模拟器镜像（宿主未开嵌套虚拟化），所以 APK 的运行时 UI 未实机验证，只做了编译 + 单元测试 + 安装包校验。

## 构建

```powershell
# Windows 主端（无需 Visual Studio / .NET SDK，使用 Roslyn csc + 系统自带 .NET Framework 4.8）
powershell -ExecutionPolicy Bypass -File tools\bootstrap.ps1   # 首次：取编译器
powershell -ExecutionPolicy Bypass -File apps\windows-agent\build.ps1
powershell -ExecutionPolicy Bypass -File apps\android\build.ps1     # APK
powershell -ExecutionPolicy Bypass -File tools\build-installer.ps1   # 安装包 exe
powershell -ExecutionPolicy Bypass -File tools\package.ps1          # 一次性产出安装包 + 便携 zip + APK
```

## 已知边界

* 无 AIDA64/HWiNFO 时，CPU 与主板温度在多数桌面主板上取不到（Windows 不暴露 MSR，需要内核驱动）；GPU 温度/功耗/风扇由 NVML 提供。
* 共享内存解析按 HWiNFO 头里声明的元素大小读取，兼容 8.x 布局；更老版本可能字段偏移不同，需要实测。
* 中继为单账户自托管设计，不做多租户审计；公网部署请配好 TLS 反代。
* 桌面窗口依赖 WebView2（Chromium 内核）；如果你更想要纯原生控件版本，`web/` 与 `apps/android` 已经共用同一套设计令牌，替换渲染层不影响其余部分。

## 致谢

* 名字与气质致敬 **Mili** 的《Excαlibur》。
* HWiNFO 共享内存布局参考公开的 `HWiNFO_SENS_SM2` 结构文档；AIDA64 共享内存/注册表格式参考官方「External Applications」手册。
* 图标为自绘 SVG，字体使用系统字体栈（SF Pro / Segoe UI Variable / Roboto / 苹方 / 微软雅黑）。
