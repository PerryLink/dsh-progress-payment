# 工程进度款审核（dsh-progress-payment）

面向工程造价与成本核算团队的本地 DeepSeek Harness 插件。读取本期进度款申报 CSV 与可选的合同基准 CSV，按合同基准逐项核对超合同量、单价不符、重复清单项与累计口径，以整数分精确核算本期金额、累计金额与累计比例，并导出带 UTF-8 BOM 和 SHA-256 校验值的审核底稿 CSV。

## 30 秒试跑

```sh
dsh plugin --profile web add dsh-progress-payment
```

装完后直接发送：

> 帮我审一下这期进度款申报，按合同基准核对超量和单价，把问题清单导成底稿。

随包样例路径：`samples/quickstart/input/declaration-2026-10.csv`。

## 核心能力

- **合同基准优先核算**：提供合同基准 CSV 时严格以基准合同量与合同单价为准，自动标出 `E_PROGRESS_CONTRACT_MISMATCH`、`E_PROGRESS_PRICE_MISMATCH` 及 `price_adjustment_cents` 核减差额。
- **整数分无漂移核算**：全程以整数分四舍五入，避免浮点累加误差。
- **6 类核心审核检查**：覆盖本期/累计超合同量、单价偏离（支持 `price_tolerance_bps` 容差）、重复清单项、基准缺失、基准量不符及累计小于本期。
- **可复核底稿导出**：`progress_export` 输出带 UTF-8 BOM 的审核底稿 CSV 至 `$DSH_HOME/dsh-progress-payment/exports/`，附带行数与 `sha256`。

## 工具与权限边界

提供 `progress_ingest`（R0 只读）、`progress_audit`（R0 只读）与 `progress_export`（R1 本地写）3 个工具。零外部运行时依赖、不联网、不调用模型；仅做量价与重复项核对，不判定变更签证、索赔、质量扣款、税率与支付比例。完整参数与错误码见 [docs/configuration.md](configuration.md)。
