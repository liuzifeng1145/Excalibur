# 账号接入：Microsoft / QQ / 微信

中继支持三种登录渠道，**一份 `.env` 配置即可全部打开**。App 里不再有「填写网站」的步骤：电脑端点一下渠道按钮就进对应授权页，手机端同理（微软在 App 内显示 9 位代码，QQ/微信跳到系统浏览器授权后自动回来）。

```
App ──POST /auth/start──► relay ──302──► Microsoft / QQ / 微信
                                      │
App ◄──轮询 /auth/session── relay ◄──/auth/callback──┘   服务端换 token → 签发 relay JWT
```

三个渠道**都不把第三方 token 交给手机**：中继服务端完成 code→token→用户信息，只下发自己的 30 天 JWT。

## 0. 推荐：本地账户 + 配对码（零注册，默认）

不想去任何平台注册，直接用「米家式」的本地账户：

1. 电脑端「数据源 → 云端中继」→ **创建本地账户**（用户名 + 口令，口令只在你的中继上以 scrypt 加盐保存）
2. 点 **生成配对码**，得到 6 位数字
3. 手机端「添加设备 → 云端」→ 输入配对码 → 立刻看到这台电脑

* 无需任何第三方、无需域名备案、无需审核
* 配对码 5 分钟有效、一次性、最多试 5 次
* 账号存在中继的 `data/state.json` 里，重启中继后仍可登录（已测）
* `.env` 里 `AUTH=local` 就是这套方案（默认值）

下面三种第三方渠道是可选项，想用再配。

## 0.1 可选：配置向导

```bash
cd apps/relay
node setup.mjs          # 交互式写 .env（地址、密钥、三个渠道的凭据）
node --env-file=.env src/server.mjs
```

向导会打印各平台需要填的回调地址，把它们复制到对应后台即可。

---

## 1. Microsoft 账户（推荐，零回调地址）

设备代码流是 **public client**，不需要回调 URI、不需要客户端密码，最适合自托管。

1. <https://entra.microsoft.com> → **应用注册** → **新注册**
2. 账户类型选「任何组织目录中的账户和个人 Microsoft 账户」（这样个人 Outlook 账号也能登录）
3. **重定向 URI 留空**
4. **身份验证 → 允许公共客户端流 → 是**
5. **API 权限 → Microsoft Graph → 委托的权限** 勾 `User.Read`（`openid profile email` 默认已有）
6. 复制 **应用程序(客户端) ID** → `.env` 的 `MS_CLIENT_ID`

体验：电脑端「数据源 → 云端中继」点 **Microsoft 账户** → 弹 9 位代码 → 浏览器登录 → 自动绑定；手机端点同一个按钮 → 同样流程 → 设备列表出现这台电脑。

> 一个应用注册可以给所有设备共用；个人用同一账号登录即自动归到同一个 `oid` 下。

---

## 2. QQ 登录（QQ 互联）

1. 打开 <https://connect.qq.com> → **应用管理 → 网站应用 → 创建应用**
2. 回调地址填：`<PUBLIC_BASE_URL>/api/v1/auth/callback?provider=qq`
   例如 `https://relay.example.com/api/v1/auth/callback?provider=qq`
3. 站点地址/备案信息按平台要求填写（国内服务器通常需要已备案域名）
4. 审核通过后拿到 **APP ID** 与 **APP KEY** → `.env` 的 `QQ_APP_ID` / `QQ_APP_KEY`

实现细节：`graph.qq.com` 的 `/oauth2.0/me` 默认返回 JSONP，中继会自动剥掉 `callback( … );` 外壳；账号键用 `openid`（`qq_<openid>`），昵称与头像从 `user/get_user_info` 取。

---

## 3. 微信登录（微信开放平台 · 网站应用）

微信没有「个人开发者」的网站扫码登录，需要**已认证的企业主体**（开放平台认证费 300 元/年）。

1. <https://open.weixin.qq.com> → **管理中心 → 网站应用 → 创建网站应用**
2. **授权回调域** 只填域名，不带协议和路径：`relay.example.com`
3. 审核通过后拿到 **AppID / AppSecret** → `.env` 的 `WECHAT_APP_ID` / `WECHAT_APP_SECRET`
4. 中继默认回调：`<PUBLIC_BASE_URL>/api/v1/auth/callback?provider=wechat`（必须落在上面那个域名下）

实现细节：`scope=snsapi_login` 扫码授权；账号键优先用 `unionid`（`wx_<unionid>`），同一微信在公众号/小程序/网站之间保持一致。

---

## 4. 验证是否生效

```bash
curl -s https://relay.example.com/api/v1/providers | jq
# {"providers":[
#   {"id":"ms","label":"Microsoft","kind":"device-code","ready":true},
#   {"id":"qq","label":"QQ","kind":"redirect","ready":true},
#   {"id":"wechat","label":"微信","kind":"redirect","ready":true},
#   {"id":"demo","label":"演示账户","kind":"demo","ready":true}]}
```

* `ready:false` 表示凭据没配全（例如 `ms` 缺 `MS_CLIENT_ID`），App 不会显示这个按钮。
* 电脑端「数据源 → 云端中继」、手机端「添加设备 → 云端」都会按这个列表渲染按钮。
* 想先不接第三方快速验证链路：`AUTH=demo`，用 `DEMO_PIN=1337` 登录。

## 5. 安全设计

| 项 | 做法 |
| --- | --- |
| state | 24 字节随机、10 分钟过期、一次性消费、绑定 provider |
| code 换取 | 只在服务端进行，`AppSecret` 永不出现在客户端 |
| 下发内容 | 只有中继自签的 HS256 JWT（`sub/name/email/iat/exp/jti`） |
| 账号主键 | `ms:<oid>` / `qq:<openid>` / `wx:<unionid>`，互不串号 |
| 限流 | `/auth/*` 每 IP 每分钟 30 次；单连接每分钟 200 帧 |
| 日志 | 只记录 provider 与账号 id，不记录 token、code、secret |

## 6. 常见问题

| 现象 | 原因 / 处理 |
| --- | --- |
| QQ 报 `redirect_uri is illegal` | 后台回调地址必须与 `PUBLIC_BASE_URL` 拼出来的完全一致（含 `?provider=qq`） |
| 微信报 `40029 invalid code` | code 只能用一次且 5 分钟有效；不要重复打开登录页 |
| 微信报 `redirect_uri 参数错误` | 开放平台里填的是**域名**，不要带 `https://` 和路径 |
| 登录成功但手机没有设备 | 电脑端要先在该账号下绑定设备（点一次登录即自动 claim） |
| 想换账号 | 电脑端「断开绑定」→ 重新登录；手机关掉该设备再重新添加 |
| 内网测试 | `PUBLIC_BASE_URL` 必须是手机能访问的地址；纯内网可用 `AUTH=demo` 或局域网直连 |

> 说明：三个渠道的「可用」都取决于你自己的开发者凭据。中继侧的实现、错误处理与协议已全部完成并有测试覆盖（`node --test test/` 88 项，其中 QQ/微信走本地 mock 授权服务器做端到端验证）；缺的只是各平台后台的 AppID/AppSecret，这部分只能由账号持有人申请。
