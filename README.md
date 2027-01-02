# dsh-progress-payment

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 零运行时依赖、整数分金额核算、无网络请求
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,989**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-progress-payment)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

![dsh-progress-payment 工具结果卡片截图](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)


### 装完后第一句试试

> 帮我审一下这期进度款申报，按合同基准核对超量和单价，把问题清单导成底稿。

## 简介

`dsh-progress-payment` 是面向 DeepSeek Harness 的本地工程进度款审核插件。它读取本期申报 CSV 与可选的合同基准 CSV，按合同基准逐项核对超合同量、单价不符、重复清单项与累计口径，以整数分精确计算本期金额、累计金额与累计比例，并导出带 UTF-8 BOM 和 SHA-256 校验值的审核底稿 CSV。

## 快速上手

1. 安装插件：

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. 最小配置（`cordis.patch.yml`，无需插件级配置键）：

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. 运行随包样例验证：

```sh
node samples/quickstart/run.mjs --check
```

卸载命令：`dsh plugin --profile web remove dsh-progress-payment`。

**首跑对话示例**：*「用 `dsh-progress-payment` 核对本期工程进度款申报表与合同基准 CSV，列出超合同量、单价偏差与核减金额。」*


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **合同基准优先核算**：提供合同基准 CSV 时严格以基准合同量与合同单价为准，申报自带合同量/单价不一致即报 `E_PROGRESS_CONTRACT_MISMATCH` 或 `E_PROGRESS_PRICE_MISMATCH`，同时给出 `price_adjustment_cents` 差额。
- **整数分无漂移计算**：数量最多 3 位小数、单价最多 2 位小数，金额全程按整数分四舍五入，避免浮点累加误差。
- **6 类核心审核检查**：覆盖超合同量（区分本期与累计）、单价偏离（支持 `price_tolerance_bps` 容差）、重复清单项（仅首行计入，重复行标 `是否计入=否`）、基准缺失、基准量不符及累计小于本期。
- **可复核底稿导出**：`progress_export` 生成带 UTF-8 BOM 的 CSV 审核底稿（Excel 打开不乱码），落盘至 `$DSH_HOME/dsh-progress-payment/exports/` 并返回路径、行数与 `sha256`。

## 工作原理

![dsh-progress-payment 审核流程图](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` 将申报 CSV 与合同基准 CSV 解析为当前会话内存批次并计算 SHA-256；`progress_audit` 逐项核对量价、重复项与累计比例；`progress_export` 重跑审核并写出审核底稿 CSV。

![dsh-progress-payment quickstart 终端输出](docs/assets/quickstart.png)

## 命令、工具与界面

本插件为纯 Host 工具插件，不注册斜杠命令、Web 路由或客户端 UI 面板，共提供 3 个工具：

| 工具 | 风险级别 | 说明 |
|---|---|---|
| `progress_ingest` | R0 只读 | 导入申报 CSV 与可选合同基准 CSV 至会话内存，返回 `batch_id` 与 SHA-256 |
| `progress_audit` | R0 只读 | 逐项核算本期/累计金额与累计比例，输出整数分汇总与问题清单 |
| `progress_export` | R1 本地写 | 重跑审核并导出带 UTF-8 BOM 的审核底稿 CSV 至 `exports/`，返回 `sha256` |

完整工具参数、表头约定与错误码见 [docs/configuration.md](docs/configuration.md)。

## 配置

本插件无 Schemastery 配置键；可通过环境变量 `DSH_PROGRESS_PAYMENT_HOME`（默认 `$DSH_HOME/dsh-progress-payment`）控制导出根目录，并在调用 `progress_audit` / `progress_export` 时传入 `price_tolerance_bps`（默认 `0`）调整单价容差。完整说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯本地与零外联**：零外部运行时依赖，不联网、不调用外部模型；原始 CSV 只读，批次仅存于当前会话内存，仅 `progress_export` 写入 `$DSH_HOME/dsh-progress-payment/exports/`。
- **格式限制**：仅支持 UTF-8（含 BOM）CSV，不直接读取 `.xlsx`、PDF 或扫描件；单行金额需在 JavaScript 安全整数范围内。
- **审核范围限制**：仅做量价与重复项核对，不判定变更签证、索赔、质量扣款、税率与支付比例，也不自动从重复项中挑选应报行。

## 兼容性

| 维度 | 要求 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 运行时依赖 | 无（零运行时依赖） |
| 平台 | 所有支持 DSH 的桌面与服务器环境（纯 ESM） |

## 扩展与进阶

- **放宽单价尾差容差**：若合同基准与申报存在固定比例折算尾差，可在 `progress_audit` 与 `progress_export` 中传入 `price_tolerance_bps`（单位万分之一）。
- **与工程量及三单匹配联动**：可结合 `dsh-ifc-qto` 输出的工程量清单作对照，再交由 `dsh-ap-three-way` 完成付款前单据核对。

## FAQ

**为什么本期金额与申报表直接汇总不一致？**  
提供合同基准时，本插件按合同基准单价重算本期金额，并同步输出按申报单价计算的金额与 `price_adjustment_cents` 差额。

**重复清单项会被重复计入总价吗？**  
不会。同一清单编码仅首次出现行计入本期金额，后续重复行报 `E_PROGRESS_DUP_ITEM` 并在底稿中标为 `是否计入=否`。

**可以直接传 Excel `.xlsx` 文件吗？**  
不可以。请先在 Excel 中另存为「CSV UTF-8」后再调用 `progress_ingest`。

## 生态与互操作

- 工具统一使用 `progress_*` 命名空间，可与 [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto)、[dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way) 等工程造价与财务插件配合使用。
- 完整 99 个 PerryLink DSH 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` 依次执行 `lint`、`typecheck`、`test` 与验收门禁 `gate`。本项目采用 [Apache License 2.0](LICENSE) 开源，另见 `NOTICE` 与 `THIRD-PARTY-NOTICES`。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
<!-- /automd:footer -->
