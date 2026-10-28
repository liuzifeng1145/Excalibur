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

### [ ] 3. 二维码配对
免手填地址，PC 生成二维码，手机扫码即连。

- [ ] PC 端内嵌纯 JS QR 库，内容 `{relayUrl, deviceId, pin}`
- [ ] 手机「扫码连接」入口，解析后直接连
- 验收：手机断 Wi-Fi 扫码 → 进入概览

## 1.2 计划

### [x] 风扇调节（NVML 直写 + 曲线引擎）
读数走 Afterburner 共享内存，控制走预设档位切换——不直接写 NVML，永远留退路。

- [x] `AfterburnerProvider.cs`：读 `MAHMSharedMemory`（风扇 % / 温度 / RPM），版本头校验，未运行优雅返回空
- [x] 数据源优先级：Afterburner → AIDA64 → HWiNFO → NVML
- [x] `POST /api/fan {"profile":N}` → `MSIAfterburner.exe /profileN`
- [x] 手机风扇卡：3 个档位按钮（静音 / 均衡 / 全速）+ 当前档位高亮
- [x] 安装向导加 Afterburner 下载直链（**已完成**）
- 实测：1107 RPM → 4696 RPM（100%）；曲线模式 48°C → 2865 RPM
- 安全：下限 30%、≥83°C 自动回退、一键恢复自动
- 前置条件：AB 里必须**取消**「User use firmware control mode」
- 验收：手机点「全速」→ AB 切换预设 → 风扇转速上升


### [ ] 安卓桌面小组件
在手机主屏直接看到实时数据，不用打开 App。

- [ ] `AppWidgetProvider` + `RemoteViews`（2×1 与 4×2 两种尺寸）
- [ ] 数据来源：App 后台服务缓存的最近一帧 `Live`（读 SharedPreferences / DataStore）
- [ ] 刷新策略：`updatePeriodMillis` 最小 30 分钟 + App 前台时用 `AppWidgetManager.updateAppWidget` 主动推送
- [ ] 点击组件 → 打开 App 详情页
- [ ] 断开连接时显示灰态 + 「点击重连」
- 注意：Android 对后台进程有约束，组件刷新不能太频繁，否则掉电
- 验收：主屏组件能显示 CPU/GPU/内存，断连时状态正确

## 三、长期排期（低优先级）

不看时间表，等硬件/等心情，优先级排在所有功能之后。

### [ ] 折叠屏适配
> 孩子们，等我能买到折叠屏再说 😂
> 目前按标准手机比例开发，折叠屏展开后布局会留白但不影响使用。

### [ ] 鸿蒙版
> 孩子们，等我能买到华为再说 😂
> 需要重写一套 ArkTS 界面 + 复用现有中继协议（协议层已是 JSON，可复用）。

## 外部阻塞

- [ ] **GitHub 账号 suspended**（2026-10-27 触发）
  - 现象：profile / repo / API 全部 404，无法登录、无法重置密码、未收到封禁通知
  - 进展：表单申诉 + Outlook 邮件；2026-10-27 收到人工回复（Ivy，要求说明使用方式），已回复
  - 解除后：`git push` → 打 `v1.1.0-beta` → 上传三个附件 → 恢复自动更新检测
- [ ] Gitee 镜像（需实名认证，暂缓）；备选 GitCode / CodeLab
- 当前分发方式：123 云盘（`Excalibur-1.1.0-beta-发布包.zip`）

## 四、已知债（随手改）

- [ ] `dist/` 里偶发残留旧名 `Excalibur-android.apk`（打包脚本顺手清掉）
- [ ] `package.ps1` 覆盖安装时确认 `relay-data` 不再被写进 payload（已加，需回归一次）
- [ ] `ROADMAP.md` 旧内容（v1.4.1 时代）已被本文件取代

## 已交付（v1.0.0）

- Windows 主端：AIDA64 / HWiNFO / 内置三源，磁盘活动时间告警，IEC 单位，采样可调，开机自启
- Android：三连法、五语言、IEC 单位、鸿蒙黑体
- 中继：固定域名、单实例锁、隧道连接自检、配置自愈、覆盖安装保留数据
- 工程：MIT、GitHub Release、README（宣传式）、THIRD-PARTY、CONTRIBUTING
