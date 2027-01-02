# dsh-progress-payment

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Sin dependencias en tiempo de ejecución, aritmética en céntimos enteros, sin red
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **2,989** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-progress-payment); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

![dsh-progress-payment tool result card screenshot](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## Descripción general

`dsh-progress-payment` es un complemento local de auditoría de pagos por avance de obra para DeepSeek Harness. Compara un CSV de declaración del período con un CSV opcional de línea base contractual, señala excesos de cantidad, desajustes de precio unitario, partidas duplicadas e incoherencias acumuladas usando aritmética entera en céntimos y exporta una hoja de revisión CSV con BOM UTF-8 y suma de verificación SHA-256.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. Configuración mínima (`cordis.patch.yml`, no se requieren claves a nivel de complemento):

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. Verifica con la muestra incluida:

```sh
node samples/quickstart/run.mjs --check
```

Desinstala con `dsh plugin --profile web remove dsh-progress-payment`.

## Capacidades principales

- **Autoridad de la línea base contractual**: Utiliza la cantidad y el precio unitario de la línea base contractual siempre que se proporcione, señalando discrepancias de declaración (`E_PROGRESS_CONTRACT_MISMATCH`, `E_PROGRESS_PRICE_MISMATCH`) e informando `price_adjustment_cents`.
- **Precisión en céntimos enteros**: Admite hasta 3 decimales para cantidades y 2 para precios unitarios, redondeando todos los cálculos monetarios a céntimos enteros sin deriva de coma flotante.
- **6 comprobaciones clave de auditoría**: Señala excesos de cantidad del período/acumulados, deriva de precio unitario (con `price_tolerance_bps` opcional), códigos BOQ duplicados (solo se cuenta la primera fila), partidas faltantes de la línea base, desajustes de cantidad contractual y anomalías de acumulado `<` período.
- **Hoja de auditoría lista para Excel**: `progress_export` escribe un CSV UTF-8 con BOM en `$DSH_HOME/dsh-progress-payment/exports/` con recuento de filas, tamaño en bytes y `sha256`.

## Cómo funciona

![dsh-progress-payment workflow diagram](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` analiza los CSV de declaración y línea base opcional en un lote en memoria de sesión con resúmenes SHA-256; `progress_audit` concilia cantidades, precios unitarios, duplicados y proporciones acumuladas; `progress_export` vuelve a ejecutar la auditoría y escribe el CSV de revisión.

![dsh-progress-payment quickstart terminal output](docs/assets/quickstart.png)

## Comandos, herramientas e interfaz

Este es un complemento de herramientas solo para el host, sin comandos de barra diagonal, rutas web ni ranuras de UI de cliente. Registra 3 herramientas:

| Herramienta | Nivel de riesgo | Descripción |
|---|---|---|
| `progress_ingest` | R0 solo lectura | Incorpora los CSV de declaración y línea base contractual opcional en memoria de sesión, devolviendo `batch_id` y SHA-256 |
| `progress_audit` | R0 solo lectura | Audita importes y proporciones del período/acumulados en céntimos enteros y devuelve incidencias estructuradas |
| `progress_export` | R1 escritura local | Reejecuta la auditoría y exporta un CSV de revisión UTF-8 BOM a `exports/` con `sha256` |

Consulta [docs/configuration.md](docs/configuration.md) para parámetros, encabezados CSV y códigos de incidencia.

## Configuración

No se requieren claves de configuración de Schemastery. Establece `DSH_PROGRESS_PAYMENT_HOME` (por defecto `$DSH_HOME/dsh-progress-payment`) para sobrescribir la raíz de exportación y pasa `price_tolerance_bps` (por defecto `0`) a `progress_audit` / `progress_export` cuando sea necesario. Consulta [docs/configuration.md](docs/configuration.md) para ver todos los detalles.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y cero dependencias**: Cero dependencias de ejecución, sin llamadas de red ni de LLM. Los CSV de origen permanecen en solo lectura, los lotes viven solo en memoria de sesión y únicamente `progress_export` escribe en `$DSH_HOME/dsh-progress-payment/exports/`.
- **Formato de entrada**: Acepta únicamente CSV UTF-8 (con o sin BOM); los archivos Excel `.xlsx`, PDF y escaneos deben exportarse primero a CSV. Los totales por fila deben caber en enteros seguros de JavaScript.
- **Alcance de auditoría**: Concilia únicamente cantidades, precios unitarios y duplicados; no dictamina variaciones, reclamaciones, deducciones de calidad, tipos impositivos ni porcentajes de pago.

## Compatibilidad

| Dimensión | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| Dependencias de ejecución | Ninguna (cero dependencias de ejecución) |
| Plataforma | Cualquier entorno que ejecute DSH (ESM puro) |

## Extensiones y uso avanzado

- **Tolerancia de precio unitario**: Pasa `price_tolerance_bps` (en puntos básicos) a `progress_audit` y `progress_export` cuando pequeñas diferencias de redondeo sean aceptables.
- **Flujo de mediciones y cuentas por pagar**: Contrasta las cantidades declaradas con mediciones de `dsh-ifc-qto` y pasa las certificaciones aprobadas a `dsh-ap-three-way`.

## Preguntas frecuentes

**¿Por qué difiere el importe auditado del período respecto a la suma declarada?**  
Cuando se proporciona una línea base contractual, los importes del período se recalculan al precio unitario del contrato, informando en paralelo los totales declarados y contractuales más `price_adjustment_cents`.

**¿Se contabilizan dos veces las partidas BOQ duplicadas?**  
No. Solo la primera aparición se incluye en el total del período; los duplicados posteriores generan `E_PROGRESS_DUP_ITEM` y se marcan como excluidos en la hoja exportada.

**¿Puede leer archivos `.xlsx` directamente?**  
No. Exporta las hojas de cálculo como CSV UTF-8 desde Excel antes de llamar a `progress_ingest`.

## Ecosistema e interoperabilidad

- Usa el espacio de nombres de herramientas `progress_*` y se combina con [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto) y [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way).
- Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de 99 complementos PerryLink DSH.

## Desarrollo y licencia

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` ejecuta `lint`, `typecheck`, `test` y `gate`. Licenciado bajo [Apache License 2.0](LICENSE) (consulta también `NOTICE` y `THIRD-PARTY-NOTICES`). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
<!-- /automd:footer -->
