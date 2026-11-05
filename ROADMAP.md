# Excαlibur 1.1 更新清单

> 基线：**v1.0.0**（2026-10-25 发布）
> 状态标记：`[ ]` 未开始 · `[~]` 进行中 · `[x]` 已完成

## 一、优先做（1.1 主线）

### [x] 1. Android 磁盘卡片
把 PC 上的两张卡搬到手机，数据管线已通（`storage[].busy`）。

- [x] `StorageMetrics.busy` 解析
- [x] 「磁盘活动时间」卡：占用率大字 + 进度条 + 读写速率，≥90% 红色
- [x] 「存储空间」卡：已用 / 总量 / 可用（IEC 单位）
- [x] 五语言文案（`disk_activity_*` / `disk_space_*`）
- 验收：手机概览能分别看到活动时间与容量，两块盘数据正确

### [x] 2. 安装前选语言
安装向导第一页加语言下拉，写入 `config.json` 的 `lang`。

- [x] `Config.Lang` 字段（注意：上次插入位置出错，先读字段区再改）
- [x] `/api/settings` 读写 `lang`
- [x] `i18n.js` 在 localStorage 为空时取服务端 `lang`
- [x] 向导加 `ComboBox`（先确认与现有控件不重叠）
- 验收：选「日本語」安装 → 首次打开控制台即为日文

### [x] 2b. SMTC 媒体控制（PC 端）
读取 Windows 正在播放的媒体并支持远程控制。

- [x] WinRT `GlobalSystemMediaTransportControlsSessionManager`（需引入 `Microsoft.Windows.SDK.Contracts`）
- [x] 推 `metrics.media`（标题/艺人/封面/播放状态）
- [x] 手机端「正在播放」卡 + 播放/暂停/切歌
- 注意：net48 加 WinRT 引用会改变 `build.ps1` 的编译方式，需先做技术验证
- 验收：手机上能看到当前曲目并能控制播放

### [x] 2c. 应用内更新日志
设置 → 关于 → 更新日志，列出 1.1.0 / 1.0.0 变更（**已完成**）。

### [x] 2d. 自动更新检测（GitHub 数据源）
从 1.0.0 起支持检查新版本，数据源用 GitHub Releases。

- [x] `GET https://api.github.com/repos/dasabi114514/Excalibur/releases/latest`
- [x] 对比 `tag_name` 与 `BuildConfig.VERSION_NAME`（语义化比较，支持 1.1.0 > 1.0.9）
- [x] 设置 → 关于 增加「检查更新」行：显示当前版本 / 最新版本 / 状态
- [x] 启动时静默检查（每 24 小时最多一次，失败静默）
- [x] 有新版 → 弹窗显示版本号 + 更新说明 + [前往下载]（打开浏览器）
- [x] 网络失败 / GitHub 不可达 → 静默跳过，不打扰用户
- 备注：GitHub 账号恢复正常后才可验证；后续可加 Gitee 作为备用源
- 验收：手动检查能正确判断「已是最新」与「有新版本」两种状态

## 二、增强（1.1 视时间）

### [x] 3. 二维码配对
免手填地址，PC 生成二维码，手机扫码即连。

- [x] PC 端内嵌纯 JS QR 库，内容 `{relayUrl, deviceId, pin}`
- [x] 手机「扫码连接」入口，解析后直接连
- 实测：PC 二维码含 局域网+中继+设备ID+密码；手机 ZXing 扫码后两种连接方式均已填好

## 1.2 计划

### [ ] 1. 安卓桌面小组件（主线）
主屏直接看实时数据，不用开 App。

- [ ] `AppWidgetProvider` + `RemoteViews`（2×1 与 4×2）
- [ ] 数据来源：App 缓存的最近一帧 `Live`（SharedPreferences / DataStore）
- [ ] 刷新：`updatePeriodMillis` 30 分钟 + App 前台时主动 `updateAppWidget`
- [ ] 点击组件打开 App；断连时显示灰态 + 「点击重连」
- 验收：主屏显示 CPU/GPU/内存，断连状态正确

### [ ] 2. 安装器健壮性（收尾）
- [x] 覆盖安装先结束 `Excalibur.Agent`（闪退根因）
- [x] 未处理异常弹窗 + `%TEMP%\excalibur-setup.log`
- [ ] 解包改「先解到临时目录 → 校验关键文件 → 再移动」，失败不留空目录
- [ ] 目标目录不可写时自动回退 `%LOCALAPPDATA%`
- [ ] 安装前检查磁盘空间 ≥ 200MB

### [ ] 3. 启动体验
- [ ] 单实例命中时提示「已在运行」并唤出窗口（现在静默退出，易被当成闪退）
- [ ] 首次启动检测 WebView2，缺失时给一键下载入口

### [ ] 4. 更新源本地化
- [x] agent 提供 `/version.json`（读 web/version.json，已接蓝奏云链接）
- [ ] 手机端改为优先读该版本信息（现在仍查 GitHub）
- [ ] 发版脚本：打包 → 传蓝奏云 → 自动改 `web/version.json`

### [ ] 5. OTA 升级（蓝奏云为数据源）
手机端检测新版本并引导升级，版本信息来自本地 `version.json`（内含蓝奏云链接 + 密码）。

- [x] agent 提供 `/version.json`（读 `web/version.json`，已写入蓝奏云分享链接与密码）
- [ ] 手机端「检查更新」改为优先读 agent 的 `/version.json`（局域网）
- [ ] 远程模式（走中继）暂时提示「请到蓝奏云下载」；待中继 `/version.json` 路由修好后再支持
- [ ] 有新版 → 弹窗显示 版本 / 更新说明 / 蓝奏云链接 + 密码，一键打开浏览器
- [ ] 中继加 `GET /version.json`（代码已写，**但重启后仍 404，待排查进程占用问题**）
- 验收：局域网内手机点检查更新 → 正确显示「已是最新」或「发现新版本」并跳转

### [ ] 6. 已知债（见下节）

## 四、已知债（随手改）

- [ ] **Afterburner 与内置曲线互相覆盖**：AB 运行时它会接管风扇，导致我们写入的转速被改回。
      已加 UI 提示；根治需要二选一：用 AB 曲线，或关闭 AB 自动风扇控制后由我们用 NVML 曲线
- [ ] 存盘曲线非法时"启动即禁用"未能端到端验证（疑似被杀进程时的 Config.Save 覆盖，非代码逻辑问题）


- [ ] `dist/` 里偶发残留旧名 `Excalibur-android.apk`（打包脚本顺手清掉）
- [ ] `package.ps1` 覆盖安装时确认 `relay-data` 不再被写进 payload（已加，需回归一次）
- [ ] `ROADMAP.md` 旧内容（v1.4.1 时代）已被本文件取代

## 已交付（v1.0.0）

- Windows 主端：AIDA64 / HWiNFO / 内置三源，磁盘活动时间告警，IEC 单位，采样可调，开机自启
- Android：三连法、五语言、IEC 单位、鸿蒙黑体
- 中继：固定域名、单实例锁、隧道连接自检、配置自愈、覆盖安装保留数据
- 工程：MIT、GitHub Release、README（宣传式）、THIRD-PARTY、CONTRIBUTING

## 远期（受硬件限制，不排期）

这两项都需要先买到对应设备才能开发与验证，因此不计入任何版本计划。

### [ ] 折叠屏适配
- 依赖：折叠屏设备
- 现状：按标准手机比例开发，展开后布局会留白，但功能不受影响
- 到手后工作量：中等（Compose 断点布局 + 双栏详情页）

### [ ] 鸿蒙版
- 依赖：华为设备（HarmonyOS NEXT）
- 现状：无
- 到手后工作量：大（ArkTS 重写 UI，但中继协议是 JSON，可复用）
