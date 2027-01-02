# dsh-progress-payment

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応） · Node `^24.22.3 || >=26.13.1` · ゼロランタイム依存・整数セント計算・通信なし
<!-- /automd:compat -->

![dsh-progress-payment ツールカード画面](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## 概要

`dsh-progress-payment` は DeepSeek Harness 向けのローカル工事出来高払い監査プラグインです。当期申告 CSV と任意の契約ベースライン CSV を照合し、数量超過・単価乖離・重複明細・累計不整合を整数セント演算で正確に検出し、UTF-8 BOM と SHA-256 チェックサム付きの監査ワークシート CSV を出力します。

## クイックスタート

1. プラグインをインストールします：

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. 最小構成（`cordis.patch.yml`、プラグイン設定キー不要）：

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. 同梱サンプルで動作確認します：

```sh
node samples/quickstart/run.mjs --check
```

アンインストール：`dsh plugin --profile web remove dsh-progress-payment`。

**初回プロンプト例**：*「`dsh-progress-payment` で当期の出来高申告 CSV と契約ベースライン CSV を照合し、数量超過・単価差・減額分を一覧にして。」*

## 主な機能

- **契約ベースライン優先計算**：契約ベースライン CSV が与えられた場合は契約数量・契約単価を正とし、`E_PROGRESS_CONTRACT_MISMATCH` / `E_PROGRESS_PRICE_MISMATCH` と `price_adjustment_cents` を報告します。
- **整数セント高精度計算**：数量は小数第 3 位まで、単価は小数第 2 位まで対応し、金額はすべて整数セントで丸めて浮動小数点誤差を排除します。
- **6 種類の主要監査チェック**：当期/累計の数量超過、単価乖離（`price_tolerance_bps` 許容差対応）、重複明細（先頭行のみ計上）、ベースライン欠落、契約数量不一致、累計 `<` 当期を検出します。
- **Excel 対応監査底稿エクスポート**：`progress_export` が UTF-8 BOM 付き CSV を `$DSH_HOME/dsh-progress-payment/exports/` へ出力し、行数と `sha256` を返します。

## 動作の仕組み

![dsh-progress-payment 監査フロー図](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` が申告 CSV と契約ベースライン CSV をセッションメモリへ読み込み SHA-256 を算出、`progress_audit` が数量・単価・重複・累計比率を検証し、`progress_export` が再監査して底稿 CSV を出力します。

![dsh-progress-payment quickstart 出力](docs/assets/quickstart.png)

## コマンド・ツール・UI

ホスト専用ツールプラグインであり、スラッシュコマンドや Web ルート、クライアント UI スロットは登録しません。3 つのツールを提供します：

| ツール | リスク区分 | 説明 |
|---|---|---|
| `progress_ingest` | R0 読み取り専用 | 申告 CSV と契約ベースライン CSV をセッションメモリへ読み込み、`batch_id` と SHA-256 を返す |
| `progress_audit` | R0 読み取り専用 | 当期/累計金額と累計比率を整数セントで検証し、問題一覧を出力 |
| `progress_export` | R1 ローカル書込 | 再監査し UTF-8 BOM 付き CSV を `exports/` へ出力、`sha256` を返す |

詳細なパラメータ・ヘッダー規約・エラーコードは [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

Schemastery 設定キーは不要です。環境変数 `DSH_PROGRESS_PAYMENT_HOME`（既定 `$DSH_HOME/dsh-progress-payment`）で出力先ルートを変更でき、`progress_audit` / `progress_export` 呼び出し時に `price_tolerance_bps`（既定 `0`）で単価許容差を調整できます。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全ローカル・ゼロ依存**：外部ランタイム依存なし、通信・モデル呼び出しなし。元 CSV は読み取り専用で、`progress_export` のみ `$DSH_HOME/dsh-progress-payment/exports/` に書き込みます。
- **入力形式制限**：UTF-8（BOM 有無両対応）CSV のみ対応し、`.xlsx` や PDF は事前に CSV 変換が必要です。
- **監査範囲制限**：数量・単価・重複項目の照合のみ行い、設計変更・クレーム・品質控除・税率・支払割合は判定しません。

## 互換性

| 項目 | 要件 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` デフォルト PTC モード対応） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| ランタイム依存 | なし（ゼロ依存） |
| プラットフォーム | DSH が動作する全環境（純 ESM） |

## 拡張と応用

- **単価端数許容差**：`progress_audit` と `progress_export` に `price_tolerance_bps`（ベーシスポイント単位）を指定できます。
- **数量積算・三者照合連携**：`dsh-ifc-qto` の数量データや `dsh-ap-three-way` の支払前照合と連携できます。

## FAQ

**当期金額が申告表の単純合計と異なるのはなぜですか？**
契約ベースラインが提供された場合、契約単価で再計算し、申告合計・契約合計・`price_adjustment_cents` を併記するためです。

**重複明細は二重計上されますか？**
いいえ。同一コードの先頭行のみ計上され、重複行は `E_PROGRESS_DUP_ITEM` として除外マークされます。

**Excel `.xlsx` を直接読み込めますか？**
いいえ。Excel で「CSV UTF-8」として保存してから `progress_ingest` を実行してください。

## エコシステムと相互運用

- `progress_*` 名前空間を使用し、`dsh-ifc-qto` や `dsh-ap-three-way` と連携可能です。
- 全 PerryLink DSH プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` は `lint`、`typecheck`、`test`、`check:readmes`、`gate` を実行します。[Apache License 2.0](LICENSE) ライセンスです（`NOTICE`、`THIRD-PARTY-NOTICES` も参照）。
