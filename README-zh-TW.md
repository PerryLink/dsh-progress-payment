# dsh-progress-payment

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 零執行期依賴、整數分金額核算、無網路請求
<!-- /automd:compat -->

![dsh-progress-payment 工具結果卡片截圖](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## 簡介

`dsh-progress-payment` 是面向 DeepSeek Harness 的本機工程進度款審核外掛。它讀取本期申報 CSV 與可選的合約基準 CSV，依合約基準逐項核對超合約量、單價不符、重複清單項與累計口徑，以整數分精確計算本期金額、累計金額與累計比例，並匯出含 UTF-8 BOM 與 SHA-256 校驗值的審核底稿 CSV。

## 快速上手

1. 安裝外掛：

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. 最小設定（`cordis.patch.yml`，無須外掛級設定鍵）：

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. 執行隨附範例驗證：

```sh
node samples/quickstart/run.mjs --check
```

移除命令：`dsh plugin --profile web remove dsh-progress-payment`。

**首跑對話範例**：*「用 `dsh-progress-payment` 核對本期工程進度款申報表與合約基準 CSV，列出超合約量、單價偏差與核減金額。」*

## 核心能力

- **合約基準優先核算**：提供合約基準 CSV 時嚴格以基準合約量與合約單價為準，申報自帶合約量/單價不一致即報 `E_PROGRESS_CONTRACT_MISMATCH` 或 `E_PROGRESS_PRICE_MISMATCH`，同時給出 `price_adjustment_cents` 差額。
- **整數分無漂移計算**：數量最多 3 位小數、單價最多 2 位小數，金額全程以整數分四捨五入，避免浮點累加誤差。
- **6 類核心審核檢查**：涵蓋超合約量（區分本期與累計）、單價偏離（支援 `price_tolerance_bps` 容差）、重複清單項（僅首列計入）、基準缺失、基準量不符及累計小於本期。
- **可覆核底稿匯出**：`progress_export` 產生含 UTF-8 BOM 的 CSV 審核底稿，落盤至 `$DSH_HOME/dsh-progress-payment/exports/` 並回傳路徑、列數與 `sha256`。

## 工作原理

![dsh-progress-payment 審核流程圖](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` 將申報 CSV 與合約基準 CSV 解析為目前會話記憶體批次並計算 SHA-256；`progress_audit` 逐項核對量價、重複項與累計比例；`progress_export` 重跑審核並寫出審核底稿 CSV。

![dsh-progress-payment quickstart 終端輸出](docs/assets/quickstart.png)

## 命令、工具與介面

本外掛為純 Host 工具外掛，不註冊斜線命令、Web 路由或用戶端 UI 面板，共提供 3 個工具：

| 工具 | 風險級別 | 說明 |
|---|---|---|
| `progress_ingest` | R0 唯讀 | 匯入申報 CSV 與可選合約基準 CSV 至會話記憶體，回傳 `batch_id` 與 SHA-256 |
| `progress_audit` | R0 唯讀 | 逐項核算本期/累計金額與累計比例，輸出整數分彙總與問題清單 |
| `progress_export` | R1 本機寫 | 重跑審核並匯出含 UTF-8 BOM 的審核底稿 CSV 至 `exports/`，回傳 `sha256` |

完整工具參數、表頭約定與錯誤碼見 [docs/configuration.md](docs/configuration.md)。

## 配置

本外掛無 Schemastery 設定鍵；可透過環境變數 `DSH_PROGRESS_PAYMENT_HOME`（預設 `$DSH_HOME/dsh-progress-payment`）控制匯出根目錄，並在呼叫 `progress_audit` / `progress_export` 時傳入 `price_tolerance_bps`（預設 `0`）調整單價容差。完整說明見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純本機與零外連**：零外部執行期依賴，不連網、不呼叫外部模型；原始 CSV 唯讀，批次僅存於會話記憶體，僅 `progress_export` 寫入 `$DSH_HOME/dsh-progress-payment/exports/`。
- **格式限制**：僅支援 UTF-8（含 BOM）CSV，不直接讀取 `.xlsx`、PDF 或掃描檔；單列金額須在 JavaScript 安全整數範圍內。
- **審核範圍限制**：僅做量價與重複項核對，不判定變更簽證、索賠、品質扣款、稅率與支付比例。

## 相容性

| 維度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 執行期依賴 | 無（零執行期依賴） |
| 平台 | 所有支援 DSH 的桌面與伺服器環境（純 ESM） |

## 擴充與進階

- **放寬單價尾差容差**：若合約基準與申報存在固定比例折算尾差，可在 `progress_audit` 與 `progress_export` 中傳入 `price_tolerance_bps`（單位萬分之一）。
- **與工程量及三單比對聯動**：可結合 `dsh-ifc-qto` 輸出的工程量清單作對照，再交由 `dsh-ap-three-way` 完成付款前單據核對。

## FAQ

**為什麼本期金額與申報表直接彙總不一致？**
提供合約基準時，本外掛依合約基準單價重算本期金額，並同步輸出依申報單價計算的金額與 `price_adjustment_cents` 差額。

**重複清單項會被重複計入總價嗎？**
不會。同一清單編碼僅首次出現列計入本期金額，後續重複列報 `E_PROGRESS_DUP_ITEM` 並在底稿中標為排除。

**可以直接傳 Excel `.xlsx` 檔案嗎？**
不可以。請先在 Excel 中另存為「CSV UTF-8」後再呼叫 `progress_ingest`。

## 生態與互操作

- 工具統一使用 `progress_*` 命名空間，可與 `dsh-ifc-qto`、`dsh-ap-three-way` 等工程造價與財務外掛配合使用。
- 完整 PerryLink DSH 外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` 依序執行 `lint`、`typecheck`、`test`、`check:readmes` 與驗收門禁 `gate`。本專案採用 [Apache License 2.0](LICENSE) 開源，另見 `NOTICE` 與 `THIRD-PARTY-NOTICES`。
