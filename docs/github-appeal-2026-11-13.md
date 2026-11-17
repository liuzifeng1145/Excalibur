# GitHub 账号解禁 · 重新申诉（2026-11-13）

## 当前状态核查

```
账号：dasabi114514
github.com/dasabi114514            → 无法访问（本机到 github.com 的连接被阻断，000）
api.github.com/users/dasabi114514  → 404（该用户不可见 = 仍处于封禁/隐藏状态）
api.github.com/repos/.../Excalibur → 404
```

结论：**账号仍未恢复**。距首次封禁（2026-10-27）已 17 天。

---

## 一、英文申诉邮件（直接复制发送）

**收件人**：`support@github.com`
**抄送**：`appeals@github.com`
**主题**：`Appeal: account dasabi114514 still suspended after 17 days — request review`

```text
Hello GitHub Support,

I am the owner of the account "dasabi114514" (registered e-mail: <你的邮箱>).
My account has been flagged/suspended since 2026-10-27, and I have not received
a reason or a resolution after my first appeal. I would like to request a manual
review.

About this account and what I use it for:

- It is a personal developer account. I write small open-source tools, mostly for
  Windows and Android, and I publish their source code under the MIT license.
- The main projects are:
  * Excalibur — a cross-platform hardware monitor (Windows agent + Android client),
    written by me from scratch in C# and Kotlin.
  * A browser extension that removes ads on a wiki site (Manifest V3).
  * A documentation site with technical write-ups.
- I do not operate any automation, scraping, spam, crypto, or resale activity.
  I do not run bots against GitHub, and I do not have multiple accounts.

If the flag was triggered by something automated, I would be grateful if you could
tell me which rule was involved so I can correct it. I am also happy to verify my
identity through any method you require, or to provide the commit history and
repository contents for review.

I would like to continue maintaining these projects on GitHub, and I am willing to
comply with any requirement you set.

Thank you for your time.

Best regards,
<你的名字>
Account: dasabi114514
E-mail: <你的邮箱>
```

> 把 `<你的邮箱>` `<你的名字>` 换成实际信息再发。**主题行里的 17 days 每天可改**，方便对方看到更新时间。

---

## 二、走官方申诉表单（比邮件更快被分派）

1. 打开 `https://support.github.com/contact`
2. 选择 **"Account access"** → **"Suspended account"**
3. 表单里粘贴上面英文正文（问题类型选 Appeal / Suspended account）
4. 附件建议附带：
   - `Excalibur` 仓库的本地截图（`git log` 截图，证明是长期个人项目）
   - 项目主页截图（`www.liuzifeng.top`）
   - 账号注册邮箱的收件截图（证明是本人）

---

## 三、中文版正文（如果表单只让填简短说明）

```text
我的账号 dasabi114514 于 2026-10-27 被封禁，至今 17 天未收到原因说明，
首次申诉后也没有回复。这是一个个人开发者账号，只用于托管我自己写的
开源工具（Windows/Android 硬件监控程序、浏览器插件、技术文档站），
全部 MIT 开源，没有自动化、爬虫、垃圾信息、多账号或任何商业转售行为。

如果封禁由自动规则触发，请告知具体条款，我会立即整改。
我愿意配合任何身份验证方式（邮箱验证、提交仓库历史、视频验证等）。
恳请人工复核并恢复账号。
```

---

## 四、跟进节奏建议

| 时间 | 动作 |
| --- | --- |
| 今天 | 发邮件 + 提交表单（两条渠道同时走） |
| 3 天后（11-16） | 未回复 → 在原邮件线程 **回复一次**（不要新开主题），附上表单编号 |
| 7 天后（11-20） | 仍未回复 → 再走一次表单，正文加一句 "This is my second request, ticket #<上次编号>" |
| 持续无果 | 把项目迁到 Gitee 为主（已完成），GitHub 作为镜像，不再阻塞发布 |

---

## 五、如果最终不解封

```
主仓库：gitee.com/liuzifeng114514/Excalibur（已在用）
镜像：  可在 GitLab / Codeberg 建一个备份远端
下载：  蓝奏云 + 站点直链（已具备）
```

**结论：GitHub 不是发布链路的单点**，解禁是加分项，不是阻塞项。

---

## 六、我能替你做/不能做的

```
✅ 写好申诉正文（上面就是）、检查账号状态、整理附件清单
❌ 代替你发邮件（需要你的邮箱）、代替你登录表单（需要你的账号）
```

把邮件发出去后告诉我，我可以在 11-16 提醒你跟进。
