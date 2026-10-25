# 中继：让手机在外面也能看到这台电脑

中继（`apps/relay`）是一个 **零依赖** 的 Node 服务：它把 Windows Agent 的遥测缓存下来，让手机通过 Microsoft 账户登录后，在任意网络下取到同一份数据。协议见 [PROTOCOL.md](../packages/protocol/PROTOCOL.md) §6。

```
Agent ──wss(/ws?role=agent)──► relay ◄──wss(/ws?role=viewer)── Android / 浏览器
             deviceToken                userJWT(Microsoft 账户)
```

## 1. 起服务（30 秒）

```bash
cd apps/relay
node src/server.mjs                       # 监听 0.0.0.0:8787，AUTH=both
# 或带配置文件
cp .env.example .env && node --env-file=.env src/server.mjs
```

无需 `npm install`：只用 Node 20+ 内置模块（含手写的 RFC 6455 WebSocket 服务端）。

### 关键环境变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `PORT` | `8787` | 监听端口 |
| `HOST` | `0.0.0.0` | 监听地址 |
| `AUTH` | `both` | 逗号分隔：`ms,qq,wechat,demo`（`both`/`all` 为全部） |
| `PUBLIC_BASE_URL` | — | 中继对外地址，用于拼 OAuth 回调（QQ/微信必填） |
| `MS_CLIENT_ID` | — | Entra 应用的 Application (client) ID，`ms` 模式必填 |
| `QQ_APP_ID` / `QQ_APP_KEY` | — | QQ互联网站应用的 App ID / App Key |
| `WECHAT_APP_ID` / `WECHAT_APP_SECRET` | — | 微信开放平台网站应用的 AppID / AppSecret |
| `RELAY_SECRET` | 随机 | 会话 JWT 的 HS256 密钥，**生产必须固定**，≥32 字符 |
| `DEMO_PIN` | `1337` | 演示账户 PIN（仅 `demo`/`both`） |
| `ALLOW_ORIGIN` | `*` | 控制台 CORS 白名单 |
| `DATA_DIR` | `./data` | `state.json` 与 `history/` 的落盘目录 |
| `TLS_CERT` / `TLS_KEY` | — | 直接提供 HTTPS/WSS（不填则交给反代） |
| `TRUST_PROXY` | `0` | 位于自建反代之后时设为 `1` |
| `AUTH_RATE_PER_MIN` | `30` | `/auth/*` 每 IP 每分钟限速 |
| `WS_FRAME_LIMIT_PER_MIN` | `200` | 单连接每分钟消息预算 |

## 2. 创建 Microsoft 应用注册（一次性，约 2 分钟）

> QQ / 微信两条渠道的申请步骤见 [ACCOUNTS.md](ACCOUNTS.md)；想一次写完配置可以 `node setup.mjs`。

1. 打开 <https://entra.microsoft.com> → **应用注册** → **新注册**。
2. 名称随意（例如 `Excαlibur Relay`）；账户类型选 **“任何组织目录中的账户和个人 Microsoft 账户”**。
3. **重定向 URI 留空** —— 设备代码流不需要回调地址。
4. 进入 **身份验证 → 高级设置 → 允许公共客户端流**，选择 **是**。
5. **API 权限 → Microsoft Graph → 委托的权限** 勾选 `User.Read`（`openid`、`profile`、`email` 默认已有）。
6. 复制 **应用程序(客户端) ID**，写入 `MS_CLIENT_ID`。不需要客户端密码。

> 设备代码流的意义：Windows 端和 Android 端都不需要浏览器回调、不需要签名指纹、不需要 broker。Agent 在控制台显示 9 位代码，你在任意设备的浏览器打开 `microsoft.com/devicelogin` 输入即可。

## 3. 绑定 Windows 主端

1. 打开本地控制台 → **数据源** → **云端中继**。
2. 填入中继地址（例如 `https://relay.example.com`）→ **保存地址**。
3. 点 **使用 Microsoft 登录**：页面显示代码并打开登录页；授权完成后自动完成设备绑定。
4. 状态变为 **在线**，`/api/v1/health` 的 `devicesOnline` 加一。

## 4. 绑定手机端

Android 端「Excαlibur Cloud（微软账户）」：填同一个中继地址 → 设备代码登录 → 从设备列表选择这台电脑。只要账户相同就能看到，不需要在同一网络。

## 5. 反向代理（推荐）

Caddy：

```
relay.example.com {
    reverse_proxy 127.0.0.1:8787
}
```

Nginx：

```nginx
location / {
    proxy_pass http://127.0.0.1:8787;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_read_timeout 3600s;
}
```

WebSocket 需要 `Upgrade`/`Connection` 透传；`proxy_read_timeout` 要大于心跳周期（中继 25 秒 ping）。

systemd：

```ini
[Unit]
Description=Excalibur relay
After=network.target

[Service]
WorkingDirectory=/opt/excalibur/apps/relay
EnvironmentFile=/opt/excalibur/apps/relay/.env
ExecStart=/usr/bin/node src/server.mjs
Restart=always
User=excalibur

[Install]
WantedBy=multi-user.target
```

## 6. 自检

```bash
curl -s https://relay.example.com/api/v1/health
# {"ok":true,"version":"1.0.0","uptimeSec":42,"devicesOnline":1,"accounts":1}

# 演示模式（不需要 Entra）
curl -s -X POST https://relay.example.com/api/v1/auth/demo \
  -H 'content-type: application/json' -d '{"name":"Tester","pin":"1337"}'
```

仓库自带一个“假手机”脚本，可直接验证中继链路：

```bash
node tools/relay-viewer-test.mjs wss://relay.example.com/ws <userJwt> <deviceId>
# → snapshot: X79 WORKSTATION | ... | tick: cpu 48% ... | OK relay delivered snapshot + tick
```

## 7. 数据与安全

* 账户只存 Microsoft Graph 的 `id / displayName / mail`；不存密码、不存 access token。
* 设备令牌为 32 字节随机数，落盘只存 `sha256`；泄露只能通过重新 claim 作废。
* 每个设备的缓存：最新 `snapshot`、最新 `tick`、24 小时 5 秒粒度的六条曲线，以及最近 100 条告警。
* `state.json` 原子写入（tmp + rename），重启不丢设备绑定；`history/<deviceId>.json` 60 秒去抖落盘。
* 单账户自托管设计：没有多租户后台、没有审计日志导出。公网部署请开启 TLS 并限制 `ALLOW_ORIGIN`。
