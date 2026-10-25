# Excαlibur · 路线图

> 最后更新：2026-10-25
> 用法：每轮从这里挑 1–2 项做完，验收后再往下走；完成后把状态改成 ✅。

## 当前基线

| 端 | 版本 | 能力 |
| --- | --- | --- |
| Android | `Excalibur-android-v1.4.1.apk` | 局域网直连 / 配对码 / 端末 ID + 密码；5 语言切换器；简中、英文、繁 TW、繁 HK 全量 196 条；日文 69 条 |
| Windows | 安装目录（热更新） | 内置中继（node）+ cloudflared 隧道 + 启动器；本地账户、设备绑定、配对码、远程凭据 |
| 中继 | 90 项测试通过 | 本地账户、设备 claim、配对码、`/remote/credentials`、`/remote/join` |

**注意**：`dist/Excalibur-Setup-1.0.0.exe` 比安装目录旧（打包脚本 csc 失败），修好前不要重装覆盖。

---

## P0 · 收尾必须做的

### 1. 打包脚本修复（csc 失败）
- 现象：`tools/package.ps1` 调 csc 编译 installer 时报错退出，安装包无法带上最新 agent/中继/启动器
- 做：定位报错 → 修复 → `package.ps1` 全流程通过 → 出新安装包并与安装目录一致
- 验收：全新机器静默安装 → `runtime/node.exe`、`relay-port.txt`、`config.json.relayUrl` 都对

### 2. 地址规范化（PC + 手机）
- 现象：地址带 `/api/v1/...` 路径、结尾斜杠、缺 scheme → 404 / DNS 错
- 做：保存时只取 `scheme://host:port`；缺 scheme 自动补 `http://`；去掉所有尾部 `/`
- 验收：粘贴 `http://127.0.0.1:8787/api/v1/health/` 也能连上

### 3. 删除「使用微软账户登录」残留按钮（手机）
- 现象：云端卡片底部仍有该按钮（主 CTA 文案未替换）
- 做：换成「使用配对码 / 本地账户登录」或直接移除
- 验收：添加设备页不再出现「微软」字样

---

## P1 · 功能

### 4. 日文补齐 69 → 196 条
- 风格：**少片假名、多汉字/和语**（計測 / 稼働 / 端末 / 遠隔 / 連携コード / 保存領域 / 冷却）
- 只保留固化的片假名：メモリ、ファン、パスワード
- 生成器：`tools/gen-ja.py`（按中文原文查表）
- 验收：切日本語后无中文残留、按钮不截断

### 5. PC 网页控制台多语言
- 现状：`index.html` + `app.js` 全硬编码中文
- 做：`web/i18n/{zh-CN,en,zh-TW,zh-HK,ja}.js` 字典 + `data-i18n` 属性 + 设置页下拉 + 存配置
- 验收：切英文后 PC 控制台无中文残留；与手机术语一致

### 6. 二维码配对（解决地址/域名痛点）
- 做：PC 端渲染二维码（内嵌纯 JS QR 库），内容含 `relayUrl + deviceId + 配对码`
- 手机：首页「扫码连接」，解析后直接连
- 验收：手机断 WiFi 扫码 → 进概览

### 7. 风扇转速页 + MSI 调节（NVML）
- 后台：`nvmlDeviceGetFanSpeed` / `nvmlDeviceSetFanSpeed_v2`，新增 `/api/fan`
- 前端：滑杆 + 二次确认 + **失败自动回滚到自动模式**
- 风险：写错可能锁转速，必须在真机验证
- 验收：设 60% → 转速跟随；异常时自动恢复

---

## P2 · 打磨

### 8. 环形卡底部横线穿字
- 网络摘要行与卡片 padding 冲突，需调布局

### 9. 0 设备空状态
- 未添加设备时概览是空白，应显示「点这里添加设备」引导卡

### 10. 设置页「尚未收到阈值」重复
- 标题行和下面单独一行重复显示

### 11. 固定域名（等实名）
- 阿里云域名 → Cloudflare Add site → 改 NS → Active
- Tunnels → Routes → `relay.<域名>` → `http://127.0.0.1:8787`
- Access 策略改 **Bypass / Everyone**
- 配置：`<安装目录>\runtime\relay-data\tunnel.json` = `{"token":"","hostname":"relay.example.com"}`
- 启动器已预留读取逻辑（见 `tools/relay-launcher.ps1`）

---

## 已知设计约束（改动时别踩）

1. **品牌写法**：`Excαlibur`（α 是希腊字母），但目录/文件名一律 ASCII `Excalibur`
2. **PowerShell 5.1**：脚本必须 UTF-8 **带 BOM**，否则中文注释导致语法错误
3. **Android 构建**：出包前必须 `:app:clean`，否则可能拿到未更新的 APK（已踩坑）
4. **JWT 密钥**：中继依赖 `relay-data/secret.txt` 固定密钥，删掉会导致所有令牌失效
5. **令牌持久化**：`RelayAccountToken` / `RelayDeviceToken` 必须写盘，否则重启后「未连接」
6. **HTTPS**：手机访问公网必须 https（Android 9+ 禁明文），隧道天然满足

---

## 本轮之后的验收清单（手动）

- [ ] 装 APK → 切 5 种语言 → 无中文残留（日文除外，未补齐）
- [ ] PC 建本地账户 → 生成配对码 → 手机配对成功
- [ ] PC 设远程密码 → 手机关 WiFi → 设备 ID + 密码连接成功
- [ ] 游戏运行中 → 手机看到 FPS 曲线与最近游戏记录
- [ ] 卸载 → 目录/快捷方式/开机自启项全部清理
