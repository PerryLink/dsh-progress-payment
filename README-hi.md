<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-progress-payment/main/docs/assets/dsh-progress-payment-tool-card-2026-12-13.png" width="100%" alt="dsh-progress-payment का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में progress_audit कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और प्रगति-भुगतान ऑडिट सारांश (6 मदें, अवधि राशि 50,763.60 CNY, संचयी 614,145.00 CNY 84.62% पर, 3 समस्याएँ; उसी टर्न में ingest 7 पंक्तियाँ / 6 मदें और 8-पंक्ति समीक्षा वर्कशीट निर्यात भी)">

<sub>वास्तविक स्क्रीनशॉट (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): <code>progress_audit</code> टूल-परिणाम का Web UI रेंडर — प्रगति-भुगतान ऑडिट सारांश (6 मदें, अवधि राशि 50,763.60 CNY, संचयी 614,145.00 CNY 84.62% पर, 3 समस्याएँ; उसी टर्न में ingest 7 पंक्तियाँ / 6 मदें और 8-पंक्ति समीक्षा वर्कशीट निर्यात भी)। सत्र वास्तविक टूल-आउटपुट से बनाए fixture से लोड हुआ, कोई mockup नहीं।</sub>

# dsh-progress-payment

**अनुबंध आधार-रेखा के हिसाब से इस अवधि का प्रगति-भुगतान तय करें: पूर्णांक सेंट में राशि, संचयी अनुपात, अधिक मात्रा/दर/दोहराई गई मदों की समस्या-सूची → समीक्षा वर्कशीट CSV।**

DeepSeek Harness के लिए पूरी तरह लोकल प्रगति-भुगतान ऑडिट टूल: एक घोषणा CSV और वैकल्पिक अनुबंध आधार-रेखा CSV पढ़ता है, हर मद की मात्रा और इकाई दर जाँचता है, अवधि राशि, संचयी राशि और संचयी अनुपात निकालता है, और अंत में एक समीक्षा-योग्य वर्कशीट निर्यात करता है — कोई नेटवर्क नहीं, कोई मॉडल कॉल नहीं, कोई अपलोड नहीं।

अंतिम सत्यापन: DeepSeek Harness `dsh-v0.3.0-rc.4` (2026-12-18).

[इंस्टॉल](#तीन-चरणों-में-शुरुआत) · [कॉन्फ़िगरेशन](#कॉन्फ़िगरेशन) · [FAQ](#faq) · [简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-%3E%3D0.2.1--rc.3%20%3C0.4.0%20%7C%7C%20%3E%3D0.2.3--0%20%3C0.3.0--0-4B67B4?style=flat-square&labelColor=2B3245)](#संगतता)
[![npm](https://img.shields.io/npm/v/dsh-progress-payment?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-progress-payment)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-progress-payment/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-progress-payment/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%3E%3D24.9.0%20%3C25-339933?style=flat-square&labelColor=2B3245)](#संगतता)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-progress-payment?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-progress-payment/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-progress-payment?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-progress-payment)

```sh
dsh plugin --profile <profile> add dsh-progress-payment
```

</div>

<sub>सामुदायिक प्लगइन, DeepSeek से असंबद्ध। कैननिकल रिपॉज़िटरी: <https://github.com/PerryLink/dsh-progress-payment>।</sub>

<sub>स्थिति: alpha / सार्वजनिक-सिंथेटिक / partial / not counted / GA नहीं — कोई ग्राहक डेटा नहीं, कोई ग्राहक साक्ष्य नहीं, और प्रोडक्शन-तैयारी या ऑडिट-निष्कर्ष का कोई दावा नहीं।</sub>

## यह क्या है

मुख्य ठेकेदार, उप-ठेकेदार या मालिक की इस अवधि की प्रगति-भुगतान घोषणा लें और उसे अनुबंध आधार-रेखा के सामने मद-दर-मद जाँचें: कोई मात्रा अनुबंध से अधिक है क्या, कोई इकाई दर बदली गई है क्या, कोई मद कोड दो बार आया है क्या? फिर पूर्णांक सेंट में अवधि राशि, संचयी राशि और संचयी अनुपात निकालें, और अंत में समीक्षा-योग्य ऑडिट वर्कशीट CSV दें।

- **उपयुक्त**: मात्रा सर्वेक्षक, लागत इंजीनियर और साइट सुपरवाइज़र जो दसियों से हज़ारों मदों वाले मासिक प्रगति-भुगतान का ऑडिट करते हैं; प्रमाणपत्र पर हस्ताक्षर से पहले मात्रा और इकाई दर जाँचना; घोषणा, अनुबंध आधार-रेखा और समस्या-सूची को एक समीक्षा-योग्य CSV में रखना; स्थिर त्रुटि कोड और दोबारा चलाने योग्य गोल्डन सैंपल चाहने वाले वर्कफ़्लो।
- **अनुपयुक्त**: मापन/निपटान सॉफ़्टवेयर या कानूनी सलाह का विकल्प; यह तय करना कि कोई परिवर्तन आदेश, दावा, रोक, कर या भुगतान अनुपात मान्य है या नहीं (यह पैकेज अधिक मात्रा दिखाता है, परिवर्तन को मंज़ूरी नहीं देता); स्कैन किए PDF या चित्रों का OCR (केवल CSV); अनुबंध आधार-रेखा के बिना स्वतंत्र मात्रा-दर सत्यापन (आधार-रेखा के बिना घोषित मान ही उपयोग होते हैं और यह कमी समस्या-सूची में दर्ज रहती है)।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-progress-payment/main/docs/assets/dsh-progress-payment-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-progress-payment/main/docs/assets/dsh-progress-payment-flow-v5-light.svg" width="100%" alt="dsh-progress-payment संरचना: घोषणा CSV (7 कॉलम) और वैकल्पिक अनुबंध आधार-रेखा CSV (3 कॉलम) progress_ingest से एक बैच बनाते हैं; progress_audit छह मदों को तीन अक्षों (अतिरिक्त मात्रा, मूल्य, दोहराव) पर जाँचता है, अवधि राशि और संचित अनुपात निकालता है, सारांश needs_review देता है; progress_export 8 पंक्तियों की शीट $DSH_HOME/dsh-progress-payment/exports/ में लिखता है और दोहराव पंक्ति को गिना नहीं गया चिह्नित करता है">
</picture>

## तीन चरणों में शुरुआत

1. **इंस्टॉल करें** (एक चैनल चुनें):

   ```sh
   # npm चैनल (अनुशंसित; प्रकाशित संस्करण)
   dsh plugin --profile <profile> add dsh-progress-payment
   # git चैनल (नवीनतम main; git+https://github.com/PerryLink/dsh-progress-payment.git के समतुल्य)
   dsh plugin --profile <profile> add github:PerryLink/dsh-progress-payment
   # tarball चैनल: इस रेपो में pnpm pack, फिर
   dsh plugin --profile <profile> add ./dsh-progress-payment-<version>.tgz
   ```

2. **न्यूनतम कॉन्फ़िगरेशन** (कोई Config कुंजी नहीं; `cordis.patch.yml` केवल यह पंक्ति जोड़ता है):

   ```yaml
   - insert:
       - id: dsh-progress-payment
         name: 'dsh-progress-payment'
   ```

3. **सत्यापित करें कि माउंट हुआ**:

   ```sh
   dsh --profile <profile> --dump-config | grep dsh-progress-payment
   node samples/quickstart/run.mjs --check
   ```

**अनइंस्टॉल**: `dsh plugin --profile <profile> remove dsh-progress-payment` (या प्रोफ़ाइल पैच से यह पंक्ति हटाएँ)।

## मुख्य क्षमताएँ

टूल नाम स्थिर API हैं; टूल विवरण रनटाइम आउटपुट से मेल खाने के लिए अंग्रेज़ी में रखे गए हैं।

| टूल | उद्देश्य | जोखिम |
|---|---|---|
| `progress_ingest` | घोषणा CSV और वैकल्पिक अनुबंध आधार-रेखा CSV आयात करता है; `batch_id`, पंक्तियाँ, मदों की संख्या और sha256 लौटाता है; बैच केवल सत्र मेमोरी में रहता है | R0 |
| `progress_audit` | अवधि राशि, संचयी अनुपात, अनुबंध से अधिक मात्रा, दर में अंतर, आधार-रेखा अनुपस्थित/अलग, संचयी अवधि से कम और दोहराई गई मदों का ऑडिट; समस्या-सूची लौटाता है; पूर्णांक सेंट | R0 |
| `progress_export` | ऑडिट दोबारा चलाकर समीक्षा वर्कशीट CSV (UTF-8 BOM) लिखता है; पथ, पंक्तियाँ, बाइट और sha256 लौटाता है | R1 लोकल लेखन |

- **अनुबंध आधार-रेखा ही प्रमाण** — दी गई हो तो उसकी मात्रा और दर ही अधिकारिक हैं; घोषणा में लिखी अनुबंध मात्रा/दर केवल मिलान के लिए है, और अंतर `E_PROGRESS_CONTRACT_MISMATCH` या `E_PROGRESS_PRICE_MISMATCH` देता है।
- **पूर्णांक सेंट में पैसा** — मात्रा अधिकतम 3 दशमलव, दर/राशि अधिकतम 2; हर राशि पूर्णांक सेंट में गिनी जाती है और सेंट पर राउंड होती है, फ़्लोटिंग-पॉइंट जोड़ कभी नहीं।
- **संचयी दृष्टि** — हर मद अवधि राशि, संचयी राशि, अनुबंध राशि और संचयी अनुपात (2 दशमलव, अनुबंध राशि शून्य हो तो 0) देती है; 100% से ऊपर अनुपात अधिक मात्रा का सीधा संकेत है।
- **समस्या के साथ अगला कदम** — 6 ऑडिट समस्या कोड (`E_PROGRESS_*`) और 7 इनपुट/निर्यात त्रुटि कोड, हर एक «एक वाक्य + कोड + एक अगला कदम» के रूप में।
- **समीक्षा वर्कशीट CSV** — हर घोषणा पंक्ति के लिए एक पंक्ति, दोहराई गईं `是否计入=否` से चिह्नित; UTF-8 BOM जिससे Excel सीधे खोलता है, साथ में sha256।
- **केवल लोकल** — कोई नेटवर्क नहीं, कोई मॉडल कॉल नहीं, कोई अपलोड नहीं; स्रोत CSV केवल-पढ़ने योग्य हैं और कभी नहीं बदलते।

## इनपुट

- **घोषणा CSV**: UTF-8, हेडर पंक्ति के साथ। चीनी और अंग्रेज़ी हेडर दोनों चलते हैं; स्तंभों का क्रम मुक्त है और अतिरिक्त स्तंभ छोड़ दिए जाते हैं। UTF-8 BOM स्वीकार्य है।

```text
清单编码,名称,单位,合同量,合同单价,本期完成量,累计完成量
item_code,item_name,unit,contract_qty,contract_unit_price,period_qty,cumulative_qty
```

- **अनुबंध आधार-रेखा CSV** (वैकल्पिक): `item_code,contract_qty,contract_unit_price` (या `清单编码,合同量,合同单价`), वैकल्पिक नाम/इकाई स्तंभों के साथ; हर मद कोड के लिए एक पंक्ति, दोहराव `E_PROGRESS_CSV_ROW` देता है। दी गई हो तो वही अधिकारिक है; न हो तो घोषित अनुबंध मात्रा/दर उपयोग होती है।
- **परिशुद्धता**: मात्रा अधिकतम 3 दशमलव, इकाई दर अधिकतम 2; अनुबंध मात्रा शून्य से बड़ी होनी चाहिए; पैसा पूर्णांक सेंट में पढ़ा जाता है और `¥`, `￥` तथा हज़ार विभाजक छोड़ दिए जाते हैं।
- **नमूना**: `samples/quickstart/input/declaration-2026-10.csv` (7 पंक्तियाँ / 6 मदें) और `contract-baseline.csv` (6 मदें)। केवल सिंथेटिक डेटा।

## आउटपुट

- `progress_ingest`: `batch_id`, `rows`, `items`, `contract_items`, `declaration_sha256`, `contract_sha256`। एक ही CSV जोड़ी के लिए `batch_id` निर्धारक है, पर बैच केवल सत्र मेमोरी में रहता है और सहेजा नहीं जाता।
- `progress_audit`: `items[]` में अनुबंध मात्रा/दर, अवधि मात्रा, संचयी मात्रा, अवधि राशि, संचयी राशि, अनुबंध राशि, संचयी अनुपात और समस्या कोड; `issues[]` पंक्ति क्रम में; `summary` में अवधि/घोषित/अनुबंध राशि, दर समायोजन, संचयी अनुपात, समस्या गिनती और `status` (`ok` / `needs_review`)। सभी राशियाँ पूर्णांक सेंट में।
- `progress_export`: समीक्षा वर्कशीट CSV (UTF-8 BOM, Excel-तैयार) जिसका हेडर `行号,清单编码,名称,单位,合同量,合同单价(元),本期完成量,累计完成量,本期金额(元),累计金额(元),累计比例(%),是否计入,问题代码,问题说明` है; हर घोषणा पंक्ति के लिए एक पंक्ति, दोहराई गईं `是否计入=否`; `$DSH_HOME/dsh-progress-payment/exports/` में लिखा जाता है और पथ, पंक्तियाँ, बाइट और sha256 लौटाता है।
- **स्रोत CSV कभी नहीं बदलते**; कुछ अपलोड नहीं होता और कोई नेटवर्क या मॉडल कॉल नहीं होता।

### ऑडिट नियम

1. **राशि**: `अवधि राशि = अवधि मात्रा × अनुबंध इकाई दर`, पूर्ण सेंट पर राउंड; संचयी राशि भी इसी तरह। JavaScript की सुरक्षित पूर्णांक सीमा से बाहर राशि `E_PROGRESS_CSV_ROW` देती है।
2. **संचयी अनुपात**: `संचयी राशि ÷ अनुबंध राशि × 100`, 2 दशमलव; अनुबंध राशि शून्य हो तो 0।
3. **अधिक मात्रा**: `period_qty > contract_qty` या `cumulative_qty > contract_qty` → `E_PROGRESS_OVER_QTY`, `kind` से अलग (`period_over_contract` / `cumulative_over_contract`)।
4. **दर में अंतर**: घोषित अनुबंध इकाई दर ≠ आधार-रेखा दर → `E_PROGRESS_PRICE_MISMATCH`; `price_tolerance_bps` तुलना ढीली करता है (डिफ़ॉल्ट 0 = सटीक)। अवधि राशि हमेशा आधार-रेखा दर से दोबारा गिनी जाती है।
5. **संचयी > अनुबंध मात्रा**: वही `cumulative_over_contract` प्रकार; अनुपात 100% से ऊपर जा सकता है। अधिक मात्रा अपने-आप घटाई नहीं जाती — परिवर्तन या निपटान चाहिए।
6. **दोहराई गई मद**: एक ही मद कोड एक से अधिक बार → `E_PROGRESS_DUP_ITEM`; केवल पहली बार गिनी जाती है और बाकी पंक्तियाँ वर्कशीट में `是否计入=否` होती हैं।
7. **आधार-रेखा अनुपस्थित/अलग**: `E_PROGRESS_CONTRACT_MISSING` / `E_PROGRESS_CONTRACT_MISMATCH`; मद न मिले तो घोषित मान उपयोग होते हैं और चिह्न लगता है, इसलिए उसे सत्यापित न मानें।
8. **संचयी अवधि से कम**: `E_PROGRESS_QTY_INCONSISTENT`, आमतौर पर पिछली संचयी गलत भरी गई।

## उदाहरण

यह वाक्य एजेंट में चिपकाएँ:

```text
帮我审一下这期进度款申报，按合同基准核对超量和单价，把问题清单导成底稿。
```

साथ दिए नमूने को दोबारा चलाकर गोल्डन फ़ाइल से मिलाएँ:

```sh
node samples/quickstart/run.mjs --check
```

![dsh-progress-payment quickstart का वास्तविक आउटपुट](https://raw.githubusercontent.com/PerryLink/dsh-progress-payment/main/docs/assets/quickstart.png)

![dsh-progress-payment quickstart का वास्तविक आउटपुट](https://raw.githubusercontent.com/PerryLink/dsh-progress-payment/main/docs/assets/dsh-progress-payment-demo.gif)

*उसी इलस्ट्रेटिव मॉकअप का एनिमेटेड संस्करण।*

यह एक वास्तविक रन है: 7 घोषणा पंक्तियाँ / 6 मदें, अवधि राशि **50,763.60 CNY**, संचयी **614,145.00 CNY (84.62%)**, और 3 अवरोधक समस्याएँ — आयताकार स्तंभ संचयी 101.5 m³ तक पहुँचा जबकि अनुबंध 95 m³ था, फ़ॉर्मवर्क की दर आधार-रेखा 55.00 के सामने 65.00 थी, और एक मद कोड दो बार आया। वर्कशीट में 8 पंक्तियाँ (हेडर + 7) और 1,291 बाइट हैं। `samples/quickstart/expected/result.json` `node samples/quickstart/run.mjs --json` का वास्तविक आउटपुट है, हाथ से लिखा नहीं; मूल लॉग [`docs/assets/quickstart.log`](docs/assets/quickstart.log) में है।

## कॉन्फ़िगरेशन

इस प्लगइन में **कोई Config कुंजी नहीं** — सब कुछ तीनों टूल के कॉल पैरामीटर से नियंत्रित होता है:

| टूल | पैरामीटर | आवश्यक | अर्थ |
|---|---|---|---|
| `progress_ingest` | `declaration_csv` | हाँ | अवधि की घोषणा CSV की टेक्स्ट सामग्री |
| `progress_ingest` | `contract_csv` | नहीं | अनुबंध आधार-रेखा CSV की टेक्स्ट सामग्री; न देने पर घोषित अनुबंध मात्रा/दर उपयोग होती है |
| `progress_ingest` | `source_name` | नहीं | स्रोत लेबल, डिफ़ॉल्ट `declaration.csv`; केवल पहचान के लिए |
| `progress_audit` | `batch_id` | हाँ | `progress_ingest` से मिला बैच id |
| `progress_audit` | `price_tolerance_bps` | नहीं | इकाई-दर सहनशीलता, बेसिस पॉइंट में; डिफ़ॉल्ट 0 (सटीक); ऋणात्मक या NaN `E_PROGRESS_OPTION_INVALID` देता है |
| `progress_export` | `batch_id` | हाँ | ऊपर जैसा |
| `progress_export` | `filename` | नहीं | निर्यात फ़ाइल नाम, केवल `[A-Za-z0-9._-]`, अधिकतम 120 अक्षर; डिफ़ॉल्ट `progress-audit-<batch short id>.csv` |
| `progress_export` | `price_tolerance_bps` | नहीं | दोबारा ऑडिट के लिए दर सहनशीलता, डिफ़ॉल्ट 0 |

कॉल उदाहरण (टूल सतह):

```sh
# 1) घोषणा आयात करें (टूल सतह)
#    progress_ingest({ declaration_csv, contract_csv })

# 2) ऑडिट करें (टूल सतह)
#    progress_audit({ batch_id })

# 3) वर्कशीट निर्यात करें (टूल सतह)
#    progress_export({ batch_id, filename: "progress-audit-2026-10.csv" })
```

टेस्ट में लोकल लेखन रूट को `DSH_PROGRESS_PAYMENT_HOME` पर्यावरण चर से बदला जा सकता है; डिफ़ॉल्ट ठीक `$DSH_HOME/dsh-progress-payment` है।

## FAQ

<details>
<summary>अवधि राशि मेरी गणना से अलग क्यों है?</summary>

ऑडिट हर पंक्ति को **अनुबंध आधार-रेखा की इकाई दर** पर गिनता है, घोषणा में लिखी दर पर नहीं। अलग दर `E_PROGRESS_PRICE_MISMATCH` देती है और दोनों राशियाँ बताई जाती हैं (`declared_period_amount_cents` और `period_amount_cents`); अंतर `summary.price_adjustment_cents` में है। मात्रा × दर पूर्ण सेंट पर राउंड होती है।

</details>

<details>
<summary>कौन-सी अनुबंध मात्रा सीमा है?</summary>

आधार-रेखा दी गई हो तो वही मान्य है; घोषित मात्रा केवल तब उपयोग होती है जब आधार-रेखा न हो। `period_qty > contract_qty` और `cumulative_qty > contract_qty` दोनों `E_PROGRESS_OVER_QTY` देते हैं, `kind` से अलग (`period_over_contract` / `cumulative_over_contract`)। अधिक मात्रा अपने-आप राशि से नहीं घटती — परिवर्तन या निपटान चाहिए।

</details>

<details>
<summary>दोहराई गई मदों का दो बार भुगतान होगा?</summary>

नहीं। केवल पहली बार अवधि राशि में गिनी जाती है; बाकी पंक्तियाँ वर्कशीट में `是否计入=否` होती हैं और `E_PROGRESS_DUP_ITEM` देती हैं। कौन-सी पंक्ति सही है, यह फैसला इंसान का है।

</details>

<details>
<summary>क्या यह मेरी CSV बदलता या अपलोड करता है?</summary>

नहीं। केवल बताई गई CSV पढ़ता है, केवल `$DSH_HOME/dsh-progress-payment/exports/` में लिखता है, और कभी नेटवर्क, मॉडल कॉल या अपलोड उपयोग नहीं करता। `progress_ingest` का बैच सत्र मेमोरी में रहता है, इसलिए नए सत्र में दोबारा आयात करना होगा।

</details>

<details>
<summary>क्या यह सीधे Excel पढ़ सकता है?</summary>

नहीं। पहले शीट को **CSV UTF-8** के रूप में सहेजें। BOM वाली UTF-8 CSV स्वीकार्य हैं; xlsx, PDF और स्कैन समर्थित नहीं हैं।

</details>

## अनुमतियाँ

पढ़ना: उपयोगकर्ता द्वारा बताई गई घोषणा CSV और अनुबंध आधार-रेखा CSV (नमूना: `samples/quickstart/input/`); और कुछ नहीं।
लिखना: केवल `$DSH_HOME/dsh-progress-payment/exports/` (समीक्षा वर्कशीट CSV); स्रोत फ़ाइलें नहीं बदलतीं।
नेटवर्क: नहीं।
बाहरी सिस्टम: कोई नहीं।

`progress_ingest` और `progress_audit` **R0** हैं (केवल-पढ़ने योग्य; `ingest` बैच सत्र मेमोरी में रखता है और कोई फ़ाइल नहीं लिखता)। `progress_export` **R1** है (लोकल लेखन, `$DSH_HOME/dsh-progress-payment/exports/` में)। टेस्ट के लिए `DSH_PROGRESS_PAYMENT_HOME` लोकल लेखन रूट बदल सकता है; डिफ़ॉल्ट ठीक `$DSH_HOME/dsh-progress-payment` है।

## स्वीकृति साक्ष्य

सार्वजनिक/सिंथेटिक fixture `samples/quickstart/` में हैं; `ACCEPTANCE.csv` जाँच दर्ज करता है। quickstart पंक्ति के अलावा सभी पंक्तियाँ `counted=false` हैं।

| req_id | metric | threshold | actual | pass | source | counted |
|---|---|---|---|---|---|---|
| PG-A02 | period amount (cents) | 5076360 | 5076360 | true | public/synthetic | false |
| PG-A06 | price mismatch | E_PROGRESS_PRICE_MISMATCH x1 | 1 | true | public/synthetic | false |
| PS1-QS01 | quickstart golden | 1/1 | 1 | true | synthetic/quickstart | true |

*ये fixture-समर्थित पंक्तियाँ हैं, ग्राहक रन नहीं; कोई आउटपुट नहीं गढ़ा गया।*

## सीमाएँ और ज्ञात सीमाएँ

- **केवल मात्रा-दर**: परिवर्तन, दावों, रोक, कर या भुगतान अनुपात पर फैसला नहीं; उनके लिए अनुबंध और इंसान चाहिए।
- **एक ही दर आधार**: घोषणा का `contract_unit_price` मूल्यांकन आधार है; वर्तमान दर या सूचकांक दर का स्तंभ नहीं है।
- **दोहराव का स्वतः चयन नहीं**: दोहराई गई मदें सूचीबद्ध होती हैं और केवल पहली पंक्ति गिनी जाती है; सही पंक्ति इंसान चुने।
- **राशि सीमा**: हर पंक्ति JavaScript की सुरक्षित पूर्णांक सीमा में रहनी चाहिए; वरना `E_PROGRESS_CSV_ROW`।
- **केवल CSV**: xlsx, PDF या स्कैन किए दस्तावेज़ नहीं।
- केवल सार्वजनिक/सिंथेटिक नमूने; alpha/partial, not counted, GA या प्रोडक्शन-तैयारी का दावा नहीं।

## संगतता

| आयाम | स्थिति |
|---|---|
| Harness | `dsh >=0.2.1-rc.3 <0.4.0 \|\| >=0.2.3-0 <0.3.0-0` |
| Node | `>=24.9.0 <25` |
| प्लेटफ़ॉर्म | सभी; केवल लोकल फ़ाइलें |
| डेटा | कोई नेटवर्क नहीं, कोई मॉडल कॉल नहीं, कोई अपलोड नहीं |

## पारिस्थितिकी और गुणवत्ता

- [npm पैकेज पेज](https://www.npmjs.com/package/dsh-progress-payment) (संस्करण और डाउनलोड)
- [CI वर्कफ़्लो](https://github.com/PerryLink/dsh-progress-payment/actions/workflows/ci.yml) (`ci.yml`: build, lint, typecheck, टेस्ट और स्वीकृति गेट)
- [समस्या-निवारण](TROUBLESHOOTING.md) (10 वास्तविक विफलताएँ, लक्षण / कारण / कार्रवाई के रूप में)
- [पारिस्थितिकी ज्ञान-आधार](https://perrylink.github.io/dsh-plugin-guide/) — प्लगइन विकास गाइड · मापा गया चयन डेटा · रखरखाव मानदंड

## संबंधित कार्य

- [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto) (मॉडल मात्राएँ, घोषित मात्राओं के मिलान के लिए)
- [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way) (भुगतान चालान / PO / GRN तीन-तरफ़ा मिलान)
- [डोमेन सूचकांक](https://perrylink.github.io/dsh-plugins/)

## विकास

```sh
pnpm install --frozen-lockfile
pnpm build && pnpm lint && pnpm typecheck
node --test test/*.test.mjs
node scripts/gate.mjs
```

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-progress-payment-tool-card-2026-12-13.png`: शामिल `samples/quickstart` नमूने पर टूल का वास्तविक आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं।

वर्तमान संस्करण `0.2.12`; 33 टेस्ट पास (`node --test test/*.test.mjs`)। रिलीज़ गेट `node scripts/gate.mjs` = मेटाडेटा lint + सभी सार्वजनिक स्वीकृति पंक्तियाँ पास + counted quickstart पंक्ति मौजूद। बैनर और संरचना चित्र [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) से प्रोग्रामेटिक रूप से बनते हैं (चार 1440x576 webp बैनर Pillow से, 1100x660 संरचना चित्र हाथ से लिखे SVG से; हर आँकड़ा `samples/quickstart/expected/result.json` से शब्दशः लिया गया है; कोई benchmark डेटा नहीं है, इसलिए evidence चार्ट नहीं बनता) और दोबारा चलाए जा सकते हैं; `docs/assets/quickstart.png` वास्तविक कैप्चर है, `docs/assets/quickstart.log` के साथ रखा गया है।

Topics: `dsh`, `dsh-plugin`, `deepseek-harness`, `progress-payment`, `construction`, `quantity-surveying`, `csv`, `perrylink`

## परिवार और आभार

यह परियोजना [PerryLink](https://github.com/PerryLink) द्वारा अनुरक्षित DeepSeek Harness प्लगइन परिवार का हिस्सा है (सभी Apache-2.0)। अगर यह उपयोगी हो, **एक स्टार अगले व्यक्ति को इसे खोजने में मदद करता है** — इससे कोई सुविधा अनलॉक नहीं होती।

- [@PerryLink](https://github.com/PerryLink) — निर्माता और अनुरक्षक: प्रगति-भुगतान ऑडिट इंजन, पूर्णांक-सेंट पैसा, CSV पार्सर और वर्कशीट निर्यातक, तीन टूल सतहें, quickstart गोल्डन नमूना और पाँच-भाषा दस्तावेज़।

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>

## लाइसेंस

[LICENSE](LICENSE) (Apache License 2.0) © 2026 dsh-progress-payment contributors। `NOTICE` और `THIRD-PARTY-NOTICES` भी देखें।

<p align="center"><sub>Apache-2.0 · सामुदायिक प्लगइन, DeepSeek से असंबद्ध।</sub></p>
