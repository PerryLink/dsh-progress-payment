# dsh-progress-payment

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode) · Node `^24.22.3 || >=26.13.1` · Zero runtime dependencies, integer-cent math, no network calls
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **2,989** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-progress-payment); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

![dsh-progress-payment tool result card screenshot](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## Overview

`dsh-progress-payment` is a local construction progress-payment auditing plugin for DeepSeek Harness. It compares a period declaration CSV against an optional contract baseline CSV, flags over-quantity, unit-price mismatch, duplicate items, and cumulative inconsistencies using integer-cent arithmetic, and exports a UTF-8 BOM review worksheet CSV with a SHA-256 checksum.

## Quick Start

1. Install the plugin:

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. Minimal configuration (`cordis.patch.yml`, no plugin-level keys required):

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. Verify with the bundled sample:

```sh
node samples/quickstart/run.mjs --check
```

Uninstall with `dsh plugin --profile web remove dsh-progress-payment`.

**First-run chat prompt:** *"Audit this progress-payment claim against the contract baseline CSV with `dsh-progress-payment` and list quantity/price variances."*

## Core Capabilities

- **Contract Baseline Authority**: Uses the contract baseline's quantity and unit price whenever provided, flagging declaration discrepancies (`E_PROGRESS_CONTRACT_MISMATCH`, `E_PROGRESS_PRICE_MISMATCH`) and reporting `price_adjustment_cents`.
- **Integer-Cent Precision**: Supports up to 3 decimal places for quantities and 2 for unit prices, rounding all monetary calculations to integer cents with zero floating-point drift.
- **6 Core Audit Checks**: Flags period/cumulative over-quantity, unit-price drift (with optional `price_tolerance_bps`), duplicate BOQ codes (only the first row is counted), missing baseline items, contract quantity mismatches, and cumulative `<` period anomalies.
- **Excel-Ready Audit Worksheet**: `progress_export` writes a UTF-8 BOM CSV to `$DSH_HOME/dsh-progress-payment/exports/` with row count, byte size, and `sha256`.

## How It Works

![dsh-progress-payment workflow diagram](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` parses declaration and optional baseline CSVs into an in-memory session batch with SHA-256 digests; `progress_audit` reconciles quantities, unit prices, duplicates, and cumulative ratios; `progress_export` re-runs the audit and writes the review CSV.

![dsh-progress-payment quickstart terminal output](docs/assets/quickstart.png)

## Commands, Tools & UI

This is a host-only tool plugin with no slash commands, web routes, or client UI slots. It registers 3 tools:

| Tool | Risk Level | Description |
|---|---|---|
| `progress_ingest` | R0 read-only | Ingests declaration and optional contract baseline CSVs into session memory, returning `batch_id` and SHA-256 |
| `progress_audit` | R0 read-only | Audits period/cumulative amounts and ratios in integer cents and returns structured issues |
| `progress_export` | R1 local write | Re-runs audit and exports a UTF-8 BOM review CSV to `exports/` with `sha256` |

See [docs/configuration.md](docs/configuration.md) for parameters, CSV headers, and issue codes.

## Configuration

No Schemastery configuration keys are required. Set `DSH_PROGRESS_PAYMENT_HOME` (default `$DSH_HOME/dsh-progress-payment`) to override the export root, and pass `price_tolerance_bps` (default `0`) to `progress_audit` / `progress_export` when needed. See [docs/configuration.md](docs/configuration.md) for full details.

## Security Boundaries, Permissions & Known Limitations

- **Offline & Zero Dependencies**: Zero runtime dependencies, no network or LLM calls. Source CSVs remain read-only, batches live only in session memory, and only `progress_export` writes to `$DSH_HOME/dsh-progress-payment/exports/`.
- **Input Format**: Accepts UTF-8 (with or without BOM) CSV only; Excel `.xlsx`, PDFs, and scans must be exported to CSV first. Row totals must fit within JavaScript safe integers.
- **Audit Scope**: Reconciles quantities, unit prices, and duplicates only; does not adjudicate variations, claims, quality deductions, tax rates, or payment ratios.

## Compatibility

| Dimension | Requirement |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` default PTC mode) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Runtime Dependencies | None (zero runtime dependencies) |
| Platform | Any environment running DSH (pure ESM) |

## Extensions & Advanced Usage

- **Unit-Price Tolerance**: Pass `price_tolerance_bps` (in basis points) to `progress_audit` and `progress_export` when small rounding differences are acceptable.
- **Quantity & AP Workflow**: Cross-check declared quantities against `dsh-ifc-qto` takeoffs and pass approved billing sheets downstream to `dsh-ap-three-way`.

## FAQ

**Why does the audited period amount differ from the declared sum?**  
When a contract baseline is supplied, period amounts are recalculated at the contract unit price, with both declared and contract totals plus `price_adjustment_cents` reported side by side.

**Are duplicate BOQ items double-counted?**  
No. Only the first occurrence is included in the period total; subsequent duplicates raise `E_PROGRESS_DUP_ITEM` and are marked excluded in the exported worksheet.

**Can it read `.xlsx` files directly?**  
No. Export spreadsheets as CSV UTF-8 from Excel before calling `progress_ingest`.

## Ecosystem & Interoperability

- Uses the `progress_*` tool namespace and pairs with [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto) and [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way).
- See [docs/family.md](docs/family.md) for the full 99-plugin PerryLink DSH catalog.

## Development & License

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` runs `lint`, `typecheck`, `test`, and `gate`. Licensed under [Apache License 2.0](LICENSE) (see also `NOTICE` and `THIRD-PARTY-NOTICES`). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
