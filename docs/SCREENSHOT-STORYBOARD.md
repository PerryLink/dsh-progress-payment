# dsh-progress-payment 截图分镜（Screenshot Storyboard）

用于维护 DSH Desktop 市场展示素材与回归校验，所有截图均基于脱敏样例 `samples/quickstart/input/declaration-2026-10.csv`。

## 镜头 1：工具结果卡总览（现有主图）

- **素材路径**：`docs/assets/dsh-progress-payment-tool-card-2026-12-13.png`
- **展示重点**：`progress_audit` 返回的整数分本期/累计金额汇总、超量/单价偏差/重复项问题清单及 `price_adjustment_cents`。

## 镜头 2：审核流程示意

- **素材路径**：`docs/assets/dsh-progress-payment-flow-v5-light.svg`
- **展示重点**：`progress_ingest`（R0）→ `progress_audit`（R0）→ `progress_export`（R1 导出 UTF-8 BOM 底稿与 SHA-256）三段闭环。

## 镜头 3：快速上手演示（Quickstart）

- **素材路径**：`docs/assets/quickstart.png`
- **触发提示词**：`帮我审一下这期进度款申报，按合同基准核对超量和单价，把问题清单导成底稿。`
- **脱敏要求**：仅使用随包脱敏工程量清单样例，不含真实合同编号、施工单位或商业报价。
