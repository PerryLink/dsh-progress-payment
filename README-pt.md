# dsh-progress-payment

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão da `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Zero dependências de runtime, aritmética em centavos inteiros, sem rede
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **2,989** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-progress-payment); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

![dsh-progress-payment tool result card screenshot](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## Visão geral

`dsh-progress-payment` é um plugin local de auditoria de medições e pagamentos por avanço de obra para DeepSeek Harness. Ele compara um CSV de declaração do período com um CSV opcional de linha de base contratual, sinaliza excesso de quantidade, divergência de preço unitário, itens duplicados e inconsistências acumuladas usando aritmética inteira em centavos, e exporta uma planilha CSV de revisão em UTF-8 BOM com checksum SHA-256.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. Configuração mínima (`cordis.patch.yml`, nenhuma chave de nível de plugin obrigatória):

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. Verifique com a amostra incluída:

```sh
node samples/quickstart/run.mjs --check
```

Desinstale com `dsh plugin --profile web remove dsh-progress-payment`.

## Recursos principais

- **Autoridade da linha de base contratual**: Usa a quantidade e o preço unitário da linha de base contratual sempre que fornecida, sinalizando divergências na declaração (`E_PROGRESS_CONTRACT_MISMATCH`, `E_PROGRESS_PRICE_MISMATCH`) e relatando `price_adjustment_cents`.
- **Precisão em centavos inteiros**: Suporta até 3 casas decimais para quantidades e 2 para preços unitários, arredondando todos os cálculos monetários para centavos inteiros sem desvio de ponto flutuante.
- **6 verificações centrais de auditoria**: Sinaliza excesso de quantidade no período/acumulado, desvio de preço unitário (com `price_tolerance_bps` opcional), códigos BOQ duplicados (apenas a primeira linha é contabilizada), itens ausentes na linha de base, divergências de quantidade contratual e anomalias de acumulado `<` período.
- **Planilha de auditoria pronta para Excel**: `progress_export` grava um CSV UTF-8 BOM em `$DSH_HOME/dsh-progress-payment/exports/` com contagem de linhas, tamanho em bytes e `sha256`.

## Como funciona

![dsh-progress-payment workflow diagram](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` analisa os CSVs de declaração e linha de base opcional em um lote em memória de sessão com resumos SHA-256; `progress_audit` reconcilia quantidades, preços unitários, duplicatas e proporções acumuladas; `progress_export` reexecuta a auditoria e grava o CSV de revisão.

![dsh-progress-payment quickstart terminal output](docs/assets/quickstart.png)

## Comandos, ferramentas e interface

Este é um plugin de ferramentas exclusivo do host, sem comandos de barra, rotas web ou slots de UI no cliente. Ele registra 3 ferramentas:

| Ferramenta | Nível de risco | Descrição |
|---|---|---|
| `progress_ingest` | R0 somente leitura | Carrega CSVs de declaração e linha de base contratual opcional na memória da sessão, retornando `batch_id` e SHA-256 |
| `progress_audit` | R0 somente leitura | Audita valores e proporções do período/acumulados em centavos inteiros e retorna problemas estruturados |
| `progress_export` | R1 escrita local | Reexecuta a auditoria e exporta um CSV de revisão UTF-8 BOM para `exports/` com `sha256` |

Consulte [docs/configuration.md](docs/configuration.md) para parâmetros, cabeçalhos CSV e códigos de ocorrência.

## Configuração

Nenhuma chave de configuração Schemastery é necessária. Defina `DSH_PROGRESS_PAYMENT_HOME` (padrão `$DSH_HOME/dsh-progress-payment`) para sobrescrever a raiz de exportação e passe `price_tolerance_bps` (padrão `0`) para `progress_audit` / `progress_export` quando necessário. Consulte [docs/configuration.md](docs/configuration.md) para todos os detalhes.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e zero dependências**: Zero dependências de execução, sem chamadas de rede ou LLM. CSVs de origem permanecem somente leitura, lotes existem apenas na memória da sessão e somente `progress_export` grava em `$DSH_HOME/dsh-progress-payment/exports/`.
- **Formato de entrada**: Aceita apenas CSV UTF-8 (com ou sem BOM); planilhas Excel `.xlsx`, PDFs e digitalizações devem ser exportados para CSV primeiro. Os totais por linha devem caber em inteiros seguros de JavaScript.
- **Escopo da auditoria**: Reconcilia apenas quantidades, preços unitários e duplicatas; não arbitra aditivos, pleitos, deduções de qualidade, alíquotas de impostos ou percentuais de pagamento.

## Compatibilidade

| Dimensão | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Dependências de execução | Nenhuma (zero dependências de execução) |
| Plataforma | Qualquer ambiente que execute DSH (ESM puro) |

## Extensões e uso avançado

- **Tolerância de preço unitário**: Passe `price_tolerance_bps` (em pontos-base) para `progress_audit` e `progress_export` quando pequenas diferenças de arredondamento forem aceitáveis.
- **Fluxo de quantitativos e contas a pagar**: Cruze as quantidades declaradas com levantamentos de `dsh-ifc-qto` e encaminhe folhas aprovadas para `dsh-ap-three-way`.

## Perguntas frequentes

**Por que o valor auditado do período difere da soma declarada?**  
Quando uma linha de base contratual é fornecida, os valores do período são recalculados pelo preço unitário do contrato, exibindo lado a lado os totais declarados e contratuais mais `price_adjustment_cents`.

**Itens BOQ duplicados são contados duas vezes?**  
Não. Apenas a primeira ocorrência é incluída no total do período; duplicatas subsequentes geram `E_PROGRESS_DUP_ITEM` e são marcadas como excluídas na planilha exportada.

**Ele consegue ler arquivos `.xlsx` diretamente?**  
Não. Exporte planilhas como CSV UTF-8 no Excel antes de chamar `progress_ingest`.

## Ecossistema e interoperabilidade

- Usa o namespace de ferramentas `progress_*` e combina com [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto) e [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way).
- Consulte [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins PerryLink DSH.

## Desenvolvimento e licença

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` executa `lint`, `typecheck`, `test` e `gate`. Licenciado sob [Apache License 2.0](LICENSE) (veja também `NOTICE` e `THIRD-PARTY-NOTICES`). Plugin comunitário, sem afiliação com a DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
