# dsh-progress-payment

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к режиму PTC по умолчанию в `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Ноль runtime-зависимостей, целочисленные расчёты, офлайн
<!-- /automd:compat -->

![Скриншот карточки инструмента dsh-progress-payment](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## Обзор

`dsh-progress-payment` — локальный плагин DeepSeek Harness для аудита промежуточных платежей по строительным контрактам. Он сверяет CSV-заявку за период с опциональной контрактной базой CSV, выявляет превышения объёмов, расхождения единичных расценок, дубликаты позиций и накопительные аномалии в целочисленных центах, а также экспортирует рабочую ведомость CSV с UTF-8 BOM и контрольной суммой SHA-256.

## Быстрый старт

1. Установите плагин:

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. Минимальная конфигурация (`cordis.patch.yml`, ключи конфигурации не требуются):

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. Проверьте встроенный пример:

```sh
node samples/quickstart/run.mjs --check
```

Удаление: `dsh plugin --profile web remove dsh-progress-payment`.

**Пример первого запроса:** *«Проверь заявку на промежуточный платёж против контрактной базы CSV с помощью `dsh-progress-payment` и выведи превышения объёмов и отклонения цен.»*

## Основные возможности

- **Приоритет контрактной базы**: При наличии базового CSV расчёт ведётся строго по контрактным объёмам и ценам с фиксацией `E_PROGRESS_CONTRACT_MISMATCH`, `E_PROGRESS_PRICE_MISMATCH` и `price_adjustment_cents`.
- **Точность в целых центах**: До 3 знаков после запятой для объёмов и 2 для расценок; полное отсутствие ошибок плавающей точки.
- **6 ключевых проверок**: Превышение объёмов за период и нарастающим итогом, отклонение цены (с допуском `price_tolerance_bps`), дубликаты позиций (учитывается только первая строка), отсутствие в базе, несовпадение контрактного объёма и накопленный итог `<` текущего периода.
- **Экспорт ведомости для Excel**: `progress_export` сохраняет CSV с UTF-8 BOM в `$DSH_HOME/dsh-progress-payment/exports/` с числом строк и `sha256`.

## Принцип работы

![Схема аудита dsh-progress-payment](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` загружает CSV в память сессии с вычислением SHA-256; `progress_audit` сверяет объёмы, цены, дубликаты и доли выполнения; `progress_export` повторяет аудит и записывает итоговую ведомость CSV.

![Вывод quickstart dsh-progress-payment](docs/assets/quickstart.png)

## Команды, инструменты и интерфейс

Плагин хоста без слеш-команд, веб-маршрутов и клиентских UI-слотов. Предоставляет 3 инструмента:

| Инструмент | Уровень риска | Описание |
|---|---|---|
| `progress_ingest` | R0 только чтение | Загружает CSV заявки и контрактной базы в память сессии (`batch_id` и SHA-256) |
| `progress_audit` | R0 только чтение | Рассчитывает суммы за период/нарастающим итогом в целых центах и выдаёт список проблем |
| `progress_export` | R1 локальная запись | Повторяет аудит и экспортирует CSV с UTF-8 BOM в `exports/` с `sha256` |

Полные параметры, заголовки CSV и коды ошибок см. в [docs/configuration.md](docs/configuration.md).

## Конфигурация

Ключи Schemastery не требуются. Переменная `DSH_PROGRESS_PAYMENT_HOME` (по умолчанию `$DSH_HOME/dsh-progress-payment`) задаёт каталог экспорта, а параметр `price_tolerance_bps` (по умолчанию `0`) в `progress_audit` / `progress_export` регулирует допуск цены. Подробнее см. [docs/configuration.md](docs/configuration.md).

## Границы безопасности, права и известные ограничения

- **Офлайн и без зависимостей**: Ноль внешних runtime-зависимостей, без сети и вызовов моделей; исходные CSV не изменяются, пишет только `progress_export` в `$DSH_HOME/dsh-progress-payment/exports/`.
- **Формат ввода**: Только CSV UTF-8 (с BOM или без); файлы `.xlsx` и PDF нужно предварительно сохранить как CSV.
- **Границы аудита**: Проверяет только объёмы, расценки и дубликаты; не оценивает допсоглашения, претензии, удержания, налоги и коэффициенты оплаты.

## Совместимость

| Параметр | Требование |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (адаптировано к режиму PTC по умолчанию в `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Зависимости | Отсутствуют |
| Платформа | Любая среда с DSH (чистый ESM) |

## Расширение и продвинутое использование

- **Допуск расценок**: Передавайте `price_tolerance_bps` (в базисных пунктах) в `progress_audit` и `progress_export`.
- **Связка с объёмами и оплатой**: Совмещается с `dsh-ifc-qto` и `dsh-ap-three-way`.

## FAQ

**Почему сумма после аудита отличается от заявленной?**
При наличии контрактной базы перерасчёт выполняется по контрактной цене, с одновременным выводом `price_adjustment_cents`.

**Учитываются ли дубликаты позиций дважды?**
Нет. В итог попадает только первая строка; повторы получают `E_PROGRESS_DUP_ITEM` и исключаются в ведомости.

**Можно ли передать файл `.xlsx` напрямую?**
Нет. Сохраните таблицу в Excel как «CSV UTF-8» перед вызовом `progress_ingest`.

## Экосистема и совместимость

- Пространство имён `progress_*`; сочетается с `dsh-ifc-qto` и `dsh-ap-three-way`.
- Полный каталог плагинов PerryLink DSH см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` запускает `lint`, `typecheck`, `test`, `check:readmes` и `gate`. Лицензия [Apache License 2.0](LICENSE) (см. также `NOTICE` и `THIRD-PARTY-NOTICES`).
