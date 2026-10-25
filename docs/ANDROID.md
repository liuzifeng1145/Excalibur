# Android 接收端

Compose 单 Activity 应用，包名 `cn.excalibur.monitor`，minSdk 26（Android 8.0），targetSdk 34。启动器名称 **Excαlibur**。

## 安装

```bash
adb install -r apps/android/build-output/Excalibur-debug.apk
# 或直接把 APK 传到手机点击安装（需允许「未知来源」）
```

* 调试签名（AGP 默认 debug keystore），可正常侧载；要上架/长期分发请用 `.\build.ps1 -Release` 生成未签名 release 包后自行签名。
* 唯一网络权限：`INTERNET`（外加 `ACCESS_NETWORK_STATE`）；`usesCleartextTraffic` 仅为局域网 `ws://` 而开启。

## 两种接入方式

| 方式 | 需要的输入 | 适用 |
| --- | --- | --- |
| 局域网直连 | 电脑内网 IP + 端口（默认 8899）+ 4 位 PIN | 同 Wi-Fi，零配置，延迟最低 |
| Excαlibur Cloud | 中继地址 + Microsoft / QQ / 微信 任一账户 | 在外、跨网络 |

PIN 与 `ws://` 地址在电脑控制台 **数据源 → 手机配对** 里，10 分钟轮换。

中继模式需要先部署中继并绑定电脑，见 [RELAY.md](RELAY.md) 与 [ACCOUNTS.md](ACCOUNTS.md)。

登录按钮由中继 `/providers` 决定：Microsoft 在 App 内显示 9 位设备代码；QQ / 微信跳到系统浏览器授权，回来后自动继续（`CloudUi.WaitingExternal`）。

## 界面

* **设备**：大标题 + 状态胶囊；每台设备一张卡片（三枚迷你环 CPU/GPU/内存 + 在线状态 + 相对时间）；下拉刷新；长按/更多菜单可删除。
* **概览**：2×2 环形仪表（CPU 负载、GPU 负载、内存、温度或磁盘占用自适应），处理器 / 显卡 / 内存 / 网络四张指标卡（大数字 + 迷你曲线 + 三格明细），存储与风扇列表，数据源徽标。
* **传感器**：分组内嵌列表（温度 / 风扇 / 电压 / 功耗 / 频率 / 占用 / 其他），带来源徽标（AIDA64 / HWiNFO / NATIVE），搜索、类型筛选，点按弹出明细（当前 / 最小 / 平均 + 折线图）。
* **进程**：CPU 占比条 + 内存，2 秒刷新。
* **历史**：1 小时 / 6 小时 / 24 小时，CPU/GPU 面积图、温度曲线、网络上下行叠层。
* **设置**：账户、中继地址、主题（跟随系统 / 深色 / 浅色）、温度单位、告警阈值展示、关于（含 Mili 致敬行）。

设计令牌与 Web 控制台共用 [packages/design/DESIGN.md](../packages/design/DESIGN.md)：同一套色板、间距、圆角、动效曲线。

## 构建

```powershell
# 需要 JDK 21、Android SDK 34、Gradle 8.9（本仓库已放在 .tools/ 下）
.\apps\android\build.ps1            # assembleDebug → build-output/Excalibur-debug.apk
.\apps\android\build.ps1 -Test      # 额外跑 JVM 单元测试
.\apps\android\build.ps1 -Clean     # 冷构建
.\apps\android\build.ps1 -Release   # 未签名 release 包
```

脚本会自动定位 JDK / SDK / Gradle，写 `local.properties`；若检出路径含非 ASCII 字符可用 `-Mirror` 复制到 ASCII 路径再构建。

## 代码结构

```
app/src/main/java/cn/excalibur/monitor/
  MainActivity.kt        单 Activity，edge-to-edge，主题/系统栏
  AppViewModel.kt        连接生命周期、重连退避、告警、聚合状态
  data/
    Protocol.kt          WS 消息编解码（hello/snapshot/tick/history/alert）
    Models.kt            设备、指标、传感器模型
    ExcaliburClient.kt   OkHttp WebSocket + 心跳 + 状态机
    RelayApi.kt          中继 REST（设备代码登录、设备列表）
    Store.kt             SharedPreferences 持久化
    SeriesBuffer.kt      本地环形曲线
    Units.kt / Endpoints.kt
  ui/
    App.kt / State.kt    屏幕状态机（Root / AddDevice / Detail）+ BackHandler
    theme/               色板、字体、间距（DESIGN.md 的 Kotlin 映射）
    components/          RingGauge、Sparkline、MetricCard、InsetList、Segmented、Sheet、TopBar…
    screens/             RootScreen、AddDeviceScreen、DetailScreen（含四个子页）、SettingsScreen
```

## 生命周期与网络

* 前台保持 WebSocket；退到后台 30 秒后断开，回到前台自动重连。
* 重连退避 1s → 30s，期间顶部显示「正在重连…」横幅；收到 `alert` 帧显示应用内横幅。
* 心跳：每 20 秒 `ping`，45 秒无 `pong` 视为掉线。
* 无后台常驻服务，因此不会耗电偷跑；想要常驻推送需要另加 ForegroundService（未实现）。

## 排错

| 现象 | 处理 |
| --- | --- |
| `PIN 错误或已过期` | PIN 10 分钟轮换，回电脑控制台重新读取 |
| 连不上 `ws://192.168…` | 手机与电脑是否同一网段；Windows 防火墙是否放行 8899；电脑上 `curl http://127.0.0.1:8899/api/pair` 是否正常 |
| 传感器页没有温度 | 电脑端未开 AIDA64/HWiNFO 共享内存，见 [DATA-SOURCES.md](DATA-SOURCES.md) |
| 中继模式空列表 | 手机与电脑是否登录同一个 Microsoft 账户；`/api/v1/health` 的 `devicesOnline` 是否为 1 |
