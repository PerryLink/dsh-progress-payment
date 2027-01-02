# dsh-progress-payment

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Keine Laufzeitabhängigkeiten, Cent-Ganzzahlrechnung, offline
<!-- /automd:compat -->

![Screenshot der dsh-progress-payment-Toolkarte](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## Überblick

`dsh-progress-payment` ist ein lokales Prüf-Plugin für Bau-Abschlagszahlungen in DeepSeek Harness. Es vergleicht eine Abschlags-CSV mit einer optionalen Vertragsbasis-CSV, erkennt Mengenüberschreitungen, Einheitspreisabweichungen, doppelte Positionen und Kumulationsfehler exakt in ganzen Cent und exportiert eine UTF-8-BOM-Prüfliste als CSV samt SHA-256-Prüfsumme.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. Minimalkonfiguration (`cordis.patch.yml`, keine Plugin-Schlüssel nötig):

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. Mitgeliefertes Beispiel prüfen:

```sh
node samples/quickstart/run.mjs --check
```

Deinstallation: `dsh plugin --profile web remove dsh-progress-payment`.

**Erster Chat-Prompt:** *„Prüfe diese Abschlagszahlung gegen die Vertragsbasis-CSV mit `dsh-progress-payment` und liste Mengen- und Preisabweichungen auf.“*

## Kernfunktionen

- **Vorrang der Vertragsbasis**: Bei vorliegender Vertragsbasis-CSV wird streng nach Vertragsmenge und Vertragspreis neu berechnet; Abweichungen melden `E_PROGRESS_CONTRACT_MISMATCH`, `E_PROGRESS_PRICE_MISMATCH` und `price_adjustment_cents`.
- **Ganzzahl-Cent-Genauigkeit**: Bis zu 3 Nachkommastellen für Mengen und 2 für Einheitspreise, ohne Gleitkomma-Rundungsdrift.
- **6 Kernprüfungen**: Perioden-/Kumulativ-Übermengen, Preisabweichungen (mit `price_tolerance_bps`), doppelte LV-Positionen (nur erste Zeile gezählt), fehlende Basispositionen, Vertragsmengenabweichungen sowie Kumulativ `<` Periode.
- **Excel-tauglicher Export**: `progress_export` schreibt eine UTF-8-BOM-CSV nach `$DSH_HOME/dsh-progress-payment/exports/` inklusive Zeilenanzahl und `sha256`.

## Funktionsweise

![dsh-progress-payment Ablaufdiagramm](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` liest Deklarations- und Basis-CSV mit SHA-256 in den Sitzungsspeicher; `progress_audit` prüft Mengen, Preise, Duplikate und Kumulationsquoten; `progress_export` wiederholt die Prüfung und schreibt die Prüf-CSV.

![dsh-progress-payment Quickstart-Ausgabe](docs/assets/quickstart.png)

## Befehle, Tools & UI

Reines Host-Tool-Plugin ohne Slash-Befehle, Web-Routen oder Client-UI-Slots. Registriert 3 Tools:

| Tool | Risikostufe | Beschreibung |
|---|---|---|
| `progress_ingest` | R0 Nur-Lese | Lädt Abschlags- und Vertragsbasis-CSV in den Sitzungsspeicher (`batch_id` + SHA-256) |
| `progress_audit` | R0 Nur-Lese | Berechnet Perioden-/Kumulativbeträge in ganzen Cent und gibt Befunde aus |
| `progress_export` | R1 Lokal-Schreib | Exportiert eine UTF-8-BOM-Prüf-CSV nach `exports/` mit `sha256` |

Alle Parameter, Spalten und Fehlercodes stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Keine Schemastery-Konfigurationsschlüssel erforderlich. Über `DSH_PROGRESS_PAYMENT_HOME` (Standard `$DSH_HOME/dsh-progress-payment`) lässt sich das Exportverzeichnis steuern; `price_tolerance_bps` (Standard `0`) wird bei `progress_audit` / `progress_export` übergeben. Details in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & ohne Abhängigkeiten**: Keine Laufzeitabhängigkeiten, kein Netzwerk, keine LLM-Aufrufe; Quell-CSVs bleiben unverändert, nur `progress_export` schreibt nach `$DSH_HOME/dsh-progress-payment/exports/`.
- **Formatgrenze**: Nur UTF-8-CSV (mit/ohne BOM); `.xlsx` oder PDF vorab als CSV exportieren.
- **Prüfgrenze**: Prüft nur Mengen, Einheitspreise und Duplikate; bewertet keine Nachträge, Ansprüche, Mängeleinbehalte, Steuersätze oder Zahlungsquoten.

## Kompatibilität

| Dimension | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Laufzeitabhängigkeiten | Keine |
| Plattform | Jede DSH-Umgebung (reines ESM) |

## Erweiterungen & fortgeschrittene Nutzung

- **Preistoleranz**: Übergeben Sie `price_tolerance_bps` (Basispunkte) an `progress_audit` und `progress_export`.
- **Mengen- & Rechnungs-Workflow**: Kombinierbar mit `dsh-ifc-qto` und `dsh-ap-three-way`.

## FAQ

**Warum weicht der geprüfte Betrag von der Deklarationssumme ab?**
Bei vorhandener Vertragsbasis wird mit dem Vertragspreis neu gerechnet und `price_adjustment_cents` separat ausgewiesen.

**Werden doppelte Positionen doppelt gezählt?**
Nein. Nur die erste Zeile zählt; Duplikate lösen `E_PROGRESS_DUP_ITEM` aus und werden im Export als ausgeschlossen markiert.

**Können `.xlsx`-Dateien direkt gelesen werden?**
Nein. Exportieren Sie Tabellen zuerst in Excel als „CSV UTF-8“.

## Ökosystem & Interoperabilität

- Nutzt den Namespace `progress_*` und ergänzt `dsh-ifc-qto` sowie `dsh-ap-three-way`.
- Vollständiger PerryLink-DSH-Katalog in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` führt `lint`, `typecheck`, `test`, `check:readmes` und `gate` aus. Lizenz: [Apache License 2.0](LICENSE) (siehe auch `NOTICE` und `THIRD-PARTY-NOTICES`).
