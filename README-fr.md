# dsh-progress-payment

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Zéro dépendance runtime, calcul en centimes entiers, hors ligne
<!-- /automd:compat -->

![Capture de la carte outil dsh-progress-payment](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## Présentation

`dsh-progress-payment` est un plugin local d'audit des situations de travaux (paiements d'avancement) pour DeepSeek Harness. Il compare un CSV de déclaration périodique à une base contractuelle CSV optionnelle, détecte les dépassements de quantités, écarts de prix unitaires, doublons et incohérences cumulées en arithmétique entière au centime, et exporte une feuille de révision CSV UTF-8 BOM avec empreinte SHA-256.

## Démarrage rapide

1. Installez le plugin :

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. Configuration minimale (`cordis.patch.yml`, aucune clé de plugin requise) :

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. Vérifiez avec l'exemple inclus :

```sh
node samples/quickstart/run.mjs --check
```

Désinstallation : `dsh plugin --profile web remove dsh-progress-payment`.

**Exemple de premier prompt :** *« Audite cette déclaration d'avancement face à la base contractuelle CSV avec `dsh-progress-payment` et liste les dépassements de quantités et écarts de prix. »*

## Fonctionnalités clés

- **Primauté de la base contractuelle** : Recalcule aux quantités et prix unitaires contractuels dès qu'une base est fournie, en signalant `E_PROGRESS_CONTRACT_MISMATCH`, `E_PROGRESS_PRICE_MISMATCH` et `price_adjustment_cents`.
- **Précision au centime entier** : Jusqu'à 3 décimales pour les quantités et 2 pour les prix unitaires, avec arrondi entier sans dérive flottante.
- **6 contrôles clés** : Dépassements périodiques/cumulés, écarts de prix (tolérance `price_tolerance_bps`), doublons de postes (seule la première ligne compte), postes absents de la base, écarts de quantité contractuelle et cumul `<` période.
- **Export prêt pour Excel** : `progress_export` génère un CSV UTF-8 BOM dans `$DSH_HOME/dsh-progress-payment/exports/` avec nombre de lignes et `sha256`.

## Fonctionnement

![Diagramme de flux dsh-progress-payment](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` charge les CSV en mémoire de session avec empreintes SHA-256 ; `progress_audit` rapproche quantités, prix, doublons et ratios cumulés ; `progress_export` relance l'audit et écrit le CSV de révision.

![Sortie terminal quickstart dsh-progress-payment](docs/assets/quickstart.png)

## Commandes, outils et interface

Plugin d'outils hôte pur sans commande slash, route web ni slot UI client. Il enregistre 3 outils :

| Outil | Niveau de risque | Description |
|---|---|---|
| `progress_ingest` | R0 lecture seule | Charge la déclaration CSV et la base contractuelle optionnelle en mémoire (`batch_id` + SHA-256) |
| `progress_audit` | R0 lecture seule | Calcule les montants périodiques/cumulés en centimes entiers et liste les anomalies |
| `progress_export` | R1 écriture locale | Relance l'audit et exporte un CSV UTF-8 BOM dans `exports/` avec `sha256` |

Voir [docs/configuration.md](docs/configuration.md) pour les paramètres, en-têtes CSV et codes d'erreur.

## Configuration

Aucune clé Schemastery requise. Définissez `DSH_PROGRESS_PAYMENT_HOME` (par défaut `$DSH_HOME/dsh-progress-payment`) pour le dossier d'export, et passez `price_tolerance_bps` (par défaut `0`) à `progress_audit` / `progress_export`. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et zéro dépendance** : Aucune dépendance externe, aucun appel réseau ni LLM ; CSV sources en lecture seule, écriture limitée à `$DSH_HOME/dsh-progress-payment/exports/` via `progress_export`.
- **Format d'entrée** : CSV UTF-8 (avec ou sans BOM) uniquement ; exporter d'abord les fichiers `.xlsx` ou PDF en CSV.
- **Périmètre d'audit** : Contrôle quantités, prix unitaires et doublons uniquement ; n'arbitre ni avenants, ni réclamations, ni retenues qualité, ni TVA.

## Compatibilité

| Dimension | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Dépendances runtime | Aucune (zéro dépendance) |
| Plateforme | Tout environnement exécutant DSH (ESM pur) |

## Extensions et usage avancé

- **Tolérance de prix unitaire** : Passez `price_tolerance_bps` (en points de base) à `progress_audit` et `progress_export`.
- **Chaîne métrés & rapprochement** : Croisez avec `dsh-ifc-qto` en amont et `dsh-ap-three-way` en aval.

## FAQ

**Pourquoi le montant audité diffère-t-il du total déclaré ?**
Lorsqu'une base contractuelle est fournie, le recalcul utilise le prix unitaire du contrat et affiche les deux totaux ainsi que `price_adjustment_cents`.

**Les postes en double sont-ils comptés deux fois ?**
Non. Seule la première occurrence est incluse ; les doublons lèvent `E_PROGRESS_DUP_ITEM` et sont exclus dans la feuille exportée.

**Peut-il lire directement un fichier `.xlsx` ?**
Non. Enregistrez d'abord le classeur au format CSV UTF-8 depuis Excel.

## Écosystème et interopérabilité

- Utilise l'espace de noms `progress_*` et s'associe à `dsh-ifc-qto` et `dsh-ap-three-way`.
- Catalogue complet des plugins PerryLink DSH dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` exécute `lint`, `typecheck`, `test`, `check:readmes` et `gate`. Licence [Apache License 2.0](LICENSE) (voir aussi `NOTICE` et `THIRD-PARTY-NOTICES`).
