# Progress Payment Audit (dsh-progress-payment)

A local construction progress-payment auditing plugin for DeepSeek Harness. It compares a period declaration CSV against an optional contract baseline CSV, flags over-quantity, unit-price drift, duplicate BOQ codes, and cumulative anomalies using integer-cent math, and exports a UTF-8 BOM review worksheet CSV with a SHA-256 checksum.

## 30-Second Quick Start

```sh
dsh plugin --profile web add dsh-progress-payment
```

Send this prompt right after install:

> 帮我审一下这期进度款申报，按合同基准核对超量和单价，把问题清单导成底稿。

Bundled sample: `samples/quickstart/input/declaration-2026-10.csv`.

## Core Capabilities

- **Contract Baseline Authority**: Recalculates amounts at contract unit prices when a baseline CSV is provided, flagging `E_PROGRESS_CONTRACT_MISMATCH` and `E_PROGRESS_PRICE_MISMATCH` with `price_adjustment_cents`.
- **Integer-Cent Precision**: Zero floating-point drift across period and cumulative totals.
- **6 Core Audit Checks**: Period/cumulative over-quantity, unit-price variance (with `price_tolerance_bps`), duplicate items, missing baseline rows, contract quantity mismatches, and cumulative `<` period anomalies.
- **Excel-Ready Worksheet Export**: `progress_export` writes a UTF-8 BOM CSV to `$DSH_HOME/dsh-progress-payment/exports/` with `sha256`.

## Tools & Boundaries

Registers `progress_ingest` (R0 read-only), `progress_audit` (R0 read-only), and `progress_export` (R1 local write). Zero runtime dependencies and zero network calls. Reconciles quantities, unit prices, and duplicates only; does not adjudicate variations, claims, tax rates, or payment ratios. See [docs/configuration.md](configuration.md).
