<div align="center">

<img src="docs/images/social-preview.ja.png" width="100%" alt="Excαlibur">

# Excαlibur

**クロスプラットフォーム・ハードウェア監視 · DeepSeek Harness で制作**

[![Release](https://img.shields.io/badge/Release-v1.2-8B5CF6?style=flat-square)](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.2)
[![Windows](https://img.shields.io/badge/Windows-10%20%2F%2011-0078D6?style=flat-square&logo=windows&logoColor=white)](#ダウンロード)
[![Android](https://img.shields.io/badge/Android-8.0%2B-3DDC84?style=flat-square&logo=android&logoColor=white)](#ダウンロード)
[![Language](https://img.shields.io/badge/languages-5-22D3EE?style=flat-square)](#言語)
[![AI](https://img.shields.io/badge/AI%20code-100%25-F59E0B?style=flat-square)](#about)
[![License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)](LICENSE)

**マシンの鼓動を、すべて見る。**

[简体中文](README.md) | [English](README.en.md) | **日本語**

[ダウンロード](#ダウンロード) · [機能](#機能) · [スクリーンショット](#スクリーンショット) · [言語](#言語) · [このソフトについて](#このソフトについて)

</div>

> 名前は [Mili](https://space.bilibili.com/ja/23340150) の「Excαlibur」に由来。
> ここでの **α はギリシャ文字 Alpha（U+03B1）**であり、英字 a ではありません。コマンドラインのパスは引用符付きで（`"%LOCALAPPDATA%\Programs\Excαlibur"`）。
> 公式サイト：<https://www.liuzifeng.top/excalibur/> · サイトのソース／README：[README-SITE.ja.md](README-SITE.ja.md)。

---

## スクリーンショット

![メイン画面 · 概要](docs/images/desktop-overview.ja.png)

> 中国語／英語のスクリーンショットは [README.md](README.md) / [README.en.md](README.en.md)。ソーシャルプレビュー画像：`docs/images/social-preview.png`（標準）、`.en.png`、`.ja.png`。

## ダウンロード

Windows 10/11 と Android 8.0 以降。Windows 用インストーラーはランタイムを同梱しており、Node のインストールは不要です。

| プラットフォーム | ファイル | サイズ | Gitee | GitHub |
| --- | --- | --- | --- | --- |
| Windows 10/11 | `Excalibur-Setup-1.2.exe` | 94.53 MiB | [ダウンロード](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-Setup-1.2.exe) | [ダウンロード](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-Setup-1.2.exe) |
| Windows ポータブル | `Excalibur-Portable-1.2.zip` | 78.35 MiB | [ダウンロード](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-Portable-1.2.zip) | [ダウンロード](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-Portable-1.2.zip) |
| Android 8.0+ | `Excalibur-android-1.2.apk` | 22.72 MiB | [ダウンロード](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-android-1.2.apk) | [ダウンロード](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-android-1.2.apk) |
| Android 履歴版 | `Excalibur-android-history.zip` | 60.62 MiB | [ダウンロード](https://gitee.com/liuzifeng114514/Excalibur/releases/download/v1.2/Excalibur-android-history.zip) | [ダウンロード](https://github.com/liuzifeng1145/Excalibur/releases/download/v1.2/Excalibur-android-history.zip) |
| 旧バージョン | v1.0 / v1.1 | — | [v1.0](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.0) · [v1.1](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.1) | [v1.0](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.0) · [v1.1](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.1) |

- SHA-256 と詳細なリリースノート：[v1.2 Release](https://github.com/liuzifeng1145/Excalibur/releases/tag/v1.2) · [Gitee v1.2](https://gitee.com/liuzifeng114514/Excalibur/releases/tag/v1.2)
- Windows 版のインストールには管理者権限が必要です。署名なしのため SmartScreen の警告が出る場合があります
- v1.1 は Windows インストーラーを単独では配布していません（1.2 と同源代码）。Android 1.1.0 ビルドを提供。旧版の説明は [README-EXCALIBUR-1.1.md](README-EXCALIBUR-1.1.md) にあります

## 機能

- **1 ウィンドウでマシン全体**：CPU / GPU / メモリ / ディスク / ネットワーク / ファン / 消費電力 / プロセス。数字の羅列ではなく階層化した読み取り
- **データは真の情報源だけ**：AIDA64 / HWiNFO の共有メモリをネイティブ解析。どちらもなければ内蔵エンジン（WMI / PDH / NVML）へ自動フォールバック
- **履歴カーブ**：CPU / GPU / メモリ / 温度 / ネットワークを時系列で保存。サンプルの捏造やゼロ埋めはしない
- **プロセスとゲーム**：CPU / メモリ順に並べ替え、ゲームのフレームレートを認識（RTSS / ソースデータ）
- **ファンカーブとメディア制御**：NVML 直書きのファンカーブ（任意で Afterburner フォールバック）。Windows の再生中メディアを読み取り、スマホから再生 / 一時停止 / 次曲
- **外出先でも確認**：LAN 直連、ペアリングコード、デバイス ID + パスワード。4G/5G でも接続可能
- **自前リレーとトンネル**：リレーと Cloudflare トンネルを同梱し、インストール直後からオンライン、再起動後も自動復旧
- **Android レシーバー**：ネイティブアプリ。デスクトップとペアリングしてリモート監視
- **AI コード 100%**：DeepSeek Harness でゼロから実装し、実機で検証

## 言語

**5 言語**の UI：簡体字中国語、繁体字中国語（台湾 / 香港）、English、日本語。スクリーンショットも言語別（中国語 / English / 日本語）に用意しています。デスクトップ・Android・インストーラーは同じ言語切替を使用します。

## このソフトについて

深夜の思いつきから真面目に作り始めた、iOS「用量 / Usage」の観点を参考にした監視ソフトです。データは正確に、UI は静かに。名前は Mili の「Excαlibur」から取っています。

**AI コード 100%** — DeepSeek Harness によるゼロからの実装、実機検証済み。

Mili「Excαlibur」に敬意を表して。センサーエコシステム：AIDA64（FinalWire）· HWiNFO64（Martin Malík）· トンネル：Cloudflare Tunnel。

## リポジトリとサイト

- サイトのソース／公式サイトの説明：[README-SITE.ja.md](README-SITE.ja.md) · 公式サイト <https://www.liuzifeng.top/excalibur/>
- 新しいメインソフト（Windows / Android）：[Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery) · [Gitee](https://gitee.com/liuzifeng114514/Ga1ahad-and-Scientific-Witchery)
- Issues / Discussions / Releases はリポジトリページを参照

## 作者

Bilibili / 小黒盒 同名アカウント：**我宣布个事叫我mc玩家**

| プラットフォーム | ホームページ |
| --- | --- |
| Bilibili | [space.bilibili.com/ja/1039201913](https://space.bilibili.com/ja/1039201913) |
| 小黒盒 | [xiaoheihe.cn/app/user/profile/61224411](https://www.xiaoheihe.cn/app/user/profile/61224411) |
| GitHub | [liuzifeng1145](https://github.com/liuzifeng1145) |
| Gitee | [liuzifeng114514](https://gitee.com/liuzifeng114514) |
| 主なプロジェクト | [Ga1ahad and Scientific Witchery](https://github.com/liuzifeng1145/Ga1ahad-and-Scientific-Witchery) · [Excalibur](https://github.com/liuzifeng1145/Excalibur) |
| フィードバック | [GitHub Issues](https://github.com/liuzifeng1145/Excalibur/issues) · [Gitee Issues](https://gitee.com/liuzifeng114514/Excalibur/issues) |

### Bilibili

![Bilibili プロフィール：Web 版とモバイル版](docs/images/authors/bilibili-app.ja.png)

### 小黒盒

![小黒盒プロフィール：Web 版とモバイル版](docs/images/authors/heihe-app.ja.png)

## ライセンス

MIT License — [LICENSE](LICENSE) を参照。
