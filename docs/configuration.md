# `dsh-progress-payment` 配置与参考手册

本文档汇总 `dsh-progress-payment` 的环境变量、3 个工具的参数说明、CSV 表头约定与审核规则。

## 1. 插件配置与环境变量

本插件无 Schemastery 配置键，在 `cordis.patch.yml` 中插入一行即可：

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

| 环境变量 | 默认值 | 说明 |
|---|---|---|
| `DSH_HOME` | 宿主默认 | 默认审核底稿导出至 `$DSH_HOME/dsh-progress-payment/exports/` |
| `DSH_PROGRESS_PAYMENT_HOME` | `$DSH_HOME/dsh-progress-payment` | 覆盖本地写根目录（测试隔离用） |

## 2. 工具清单与参数

| 工具 | 风险 | 参数 | 说明 |
|---|---|---|---|
| `progress_ingest` | R0 只读 | `declaration_csv`（必填）、`contract_csv`（可选）、`source_name`（可选，默认 `declaration.csv`） | 导入本期申报 CSV 与可选合同基准 CSV 至当前会话内存，返回 `batch_id` 与文件 `sha256` |
| `progress_audit` | R0 只读 | `batch_id`（必填）、`price_tolerance_bps`（可选，默认 `0`，单位万分之一） | 逐项核对超合同量、单价不符、重复项与累计口径，返回整数分金额、累计比例与问题清单 |
| `progress_export` | R1 本地写 | `batch_id`（必填）、`filename`（可选，匹配 `[A-Za-z0-9._-]` 最长 120 字符）、`price_tolerance_bps`（可选，默认 `0`） | 重跑审核并写出带 UTF-8 BOM 的审核底稿 CSV，返回路径、行数、字节数与 `sha256` |

## 3. 输入 CSV 表头约定

- **申报 CSV**（支持 UTF-8 及 UTF-8 BOM，列顺序不限）：`清单编码,名称,单位,合同量,合同单价,本期完成量,累计完成量`（或英文 `item_code,item_name,unit,contract_qty,contract_unit_price,period_qty,cumulative_qty`）。
- **合同基准 CSV**（可选）：`清单编码,合同量,合同单价`（或英文 `item_code,contract_qty,contract_unit_price`）。
- **数值格式**：数量最多 3 位小数，单价最多 2 位小数；合同量须 `> 0`；自动忽略 `¥`、`￥` 与千分位逗号。

## 4. 审核问题码速查

| 问题码 | 触发场景 | 处理说明 |
|---|---|---|
| `E_PROGRESS_OVER_QTY` | 本期完成量或累计完成量超过合同量（`kind` 区分 `period_over_contract` / `cumulative_over_contract`） | 超量部分不自动扣减，需走变更签证或结算 |
| `E_PROGRESS_PRICE_MISMATCH` | 申报单价与合同基准单价差异超出 `price_tolerance_bps` | 本期金额仍按合同基准单价计算并列明差额 `price_adjustment_cents` |
| `E_PROGRESS_DUP_ITEM` | 同一清单编码在申报中多次出现 | 仅首次出现行计入本期金额，其余行在底稿标 `是否计入=否` |
| `E_PROGRESS_CONTRACT_MISSING` | 合同基准中找不到对应清单编码 | 回退用申报值计算并留痕，不视为已核验 |
| `E_PROGRESS_CONTRACT_MISMATCH` | 申报自带合同量与合同基准不一致 | 以合同基准为准并标记差异 |
| `E_PROGRESS_QTY_INCONSISTENT` | 累计完成量小于本期完成量 | 排查上期累计或本期填报错误 |
| `E_PROGRESS_CSV_ROW` | 单行字段非法、基准重复编码或金额超出安全整数范围 | 按行号修正原 CSV 后重新导入 |
