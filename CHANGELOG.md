# Changelog

## [Unreleased]

## [0.2.17] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.16] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.15] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.14] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.13] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.12] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.11] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.10] - 2026-12-15

### Fixed

- Release 0.2.10: five-language README current-version lines now match `package.json` at 0.2.10.
- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.9] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-progress-payment-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool results are this plugin's genuine `progress_ingest` / `progress_audit` / `progress_export` output on `samples/quickstart/input` (7 rows / 6 items against a 6-item contract baseline; period amount 50,763.60 CNY, cumulative 614,145.00 CNY at 84.62%, 3 issues; 8-row review worksheet). `capture.json` (new) and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.2.9. Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.2.8] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.2.7] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.6] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.4] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.2] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.1] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.0] — 2026-11-13

### Breaking

- **Tool names now use underscores instead of dots.** The separator in every
  name changed from `.` to `_`: `progress` + `.` + `ingest` → `progress_ingest`,
  `progress` + `.` + `audit` → `progress_audit`, `progress` + `.` + `export` →
  `progress_export`. The provider validates every `tools[].name` against
  `^[a-zA-Z0-9_-]+$`; a dotted name makes it reject the whole `tools` array
  (`Invalid 'tools[N].name'`), so the plugin registered but no request carrying
  the tools could succeed. Dots cannot be put on the wire, so no compatibility
  alias is kept: callers must migrate to the underscore names. This is the minor
  bump that the 0.1.x compatibility promise requires for a breaking change.
- Added `test/tool-name-wire.test.mjs`: every registered tool name must match
  `^[a-zA-Z0-9_-]+$`, contain no dot, stay in the `progress_` namespace and be
  unique.
- README (five languages), `TROUBLESHOOTING.md`, the docs diagrams, the
  quickstart runner, the acceptance/lint scripts and the source/tests were
  updated with the rename.

## [0.1.0] — 2026-11-03

### Stable

- First non-alpha release: tool names and the CLI surface are covered by a
  compatibility promise (breaking changes require a minor bump).
- Ships a quickstart sample, a one-line prompt, a permission block and real captures.

## 0.1.0-alpha.1 — 2026-11-02

- First public alpha of `dsh-progress-payment`.
- `progress_ingest`: declaration CSV (7 columns, Chinese or English headers) plus an optional contract baseline; deterministic `batch_id`; session memory only.
- `progress_audit`: integer-cent period/cumulative amounts, cumulative ratio, over-contract quantity, declared-vs-baseline unit price, cumulative-over-contract, duplicate item codes, missing/mismatched baseline and cumulative-below-period checks; returns a row-ordered issue list.
- `progress_export`: UTF-8 BOM review worksheet under `$DSH_HOME/dsh-progress-payment/exports/` via `safeExportPath`; duplicate rows marked `是否计入=否`.
- Synthetic 6-item declaration (7 rows) + contract baseline, real-output golden and terminal screenshot.
- No network, no OCR, no xlsx: CSV in, CSV out, amounts in integer cents.
