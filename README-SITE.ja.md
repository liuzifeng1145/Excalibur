# Excalibur · Ga1ahad and Scientific Witchery 公式サイト

[简体中文](README.md) | [English](README.en.md) | **日本語**

> [www.liuzifeng.top](https://www.liuzifeng.top/) のソースコードとデプロイスクリプト：Ga1ahad and Scientific Witchery 製品ページ、更新履歴、WIKI、alice / manosaba / excalibur / mc-up などの派生ページ、リアルタイムアクセス統計。
>
> 旧 Excαlibur ハードウェア監視ソフト 1.1 の紹介は [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md) に保存しています。現在のメインソフトは [Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery) です。

## サイト構成

- ホーム：`/`（中文）、`/en/`（English）、`/ja/`（日本語）
- GASW 製品ページ：`/Ga1ahad-and-Scientific-Witchery/`、`/en/`、`/ja/`
- 更新履歴：`/changelog/`、`/en/changelog/`、`/ja/changelog/`
- 派生ページ：`alice/`（バンドと作品）、`manosaba/`、`excalibur/`、`mc-up/`、`bili/`、`edit/`、`stats/`、`WIKI/`、`audio/`（一部ページに英語／日本語版あり）
- ソース：`docs/site/`（静的ページとアセット）、`cloudflare/contrib-worker.js`（提案投稿／リアルタイム統計 Worker）

## アクセス統計の集計基準

`/stats/` は `edit-api.liuzifeng.top/stats`（`cloudflare/contrib-worker.js`）を読み込みます：

- **総リクエスト**：Cloudflare `requests`（HTML・アセット・API など全リクエスト）
- **ページビュー PV**：Cloudflare `pageViews`（HTML ページの読み込み）
- **人気ページ／国・地域**：`edgeResponseContentTypeName = "html"` かつ `edgeResponseStatus = 200` のリクエストのみを集計し、PV と一致（実測差 <1%）
- ページ／国の合計が PV を大きく上回る場合、統計ページは「リクエスト回数」と表示して集計基準を説明します。新しい Worker が有効になると自動的に「ページビュー／訪問回数」へ戻ります

## ビルドとデプロイ

```powershell
# 静的サイトは docs/site にあります
# Cloudflare Pages（site.liuzifeng.top / www.liuzifeng.top）へデプロイ
powershell -ExecutionPolicy Bypass -File tools\deploy-cf.ps1

# 統計・提案 Worker のデプロイ（Workers Scripts:Edit 権限のトークンが必要。cloudflare/wrangler.toml 参照）
cd cloudflare
wrangler deploy
```

- サイト：`docs/site/`、デプロイ：`tools/deploy-cf.ps1`、Worker：`cloudflare/contrib-worker.js`
- ローカルの `.tools` ツールチェーンを使用（wrangler は `%TEMP%\wr11`）；Cloudflare の認証情報はリポジトリに含めません

## リンク

- GASW リポジトリ（Gitee）：<https://gitee.com/liuzifeng114514/Ga1ahad-and-Scientific-Witchery>
- GASW リポジトリ（GitHub）：<https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery>
- GASW リリース・ダウンロード：<https://www.liuzifeng.top/Ga1ahad-and-Scientific-Witchery/>
- プライバシー：[docs/PRIVACY.md](docs/PRIVACY.md)

## ライセンス

MIT License — [LICENSE](LICENSE) を参照。旧 Excαlibur の内容とサードパーティライセンスは [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md) と [THIRD-PARTY.md](THIRD-PARTY.md) にあります。
