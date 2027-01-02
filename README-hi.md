# dsh-progress-payment

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` डिफ़ॉल्ट PTC मोड के लिए अनुकूलित) · Node `^24.22.3 || >=26.13.1` · शून्य रनटाइम निर्भरता, पूर्णांक-सेंट गणना, कोई नेटवर्क अनुरोध नहीं
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **2,989** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-progress-payment); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

![dsh-progress-payment tool result card screenshot](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## अवलोकन

`dsh-progress-payment` DeepSeek Harness के लिए एक स्थानीय निर्माण प्रगति-भुगतान ऑडिटिंग प्लगइन है। यह अवधि घोषणा CSV की तुलना एक वैकल्पिक अनुबंध बेसलाइन CSV से करता है, पूर्णांक-सेंट गणित का उपयोग करके अधिक-मात्रा, इकाई-मूल्य विसंगति, डुप्लिकेट आइटम और संचयी विसंगतियों को चिह्नित करता है, और SHA-256 चेकसम के साथ एक UTF-8 BOM समीक्षा वर्कशीट CSV निर्यात करता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. न्यूनतम कॉन्फ़िगरेशन (`cordis.patch.yml`, किसी प्लगइन-स्तरीय कुंजी की आवश्यकता नहीं):

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. बंडल किए गए नमूने के साथ सत्यापित करें:

```sh
node samples/quickstart/run.mjs --check
```

`dsh plugin --profile web remove dsh-progress-payment` से अनइंस्टॉल करें।

## मुख्य क्षमताएँ

- **अनुबंध बेसलाइन प्राथमिकता**: जब भी अनुबंध बेसलाइन प्रदान की जाती है, उसकी मात्रा और इकाई मूल्य का उपयोग करता है, घोषणा विसंगतियों (`E_PROGRESS_CONTRACT_MISMATCH`, `E_PROGRESS_PRICE_MISMATCH`) को चिह्नित करता है और `price_adjustment_cents` की रिपोर्ट करता है।
- **पूर्णांक-सेंट सटीकता**: मात्रा के लिए 3 दशमलव स्थानों और इकाई मूल्य के लिए 2 दशमलव स्थानों का समर्थन करता है, और शून्य फ़्लोटिंग-पॉइंट ड्रिफ्ट के साथ सभी मौद्रिक गणनाओं को पूर्णांक सेंट में राउंड करता है।
- **6 मुख्य ऑडिट जाँच**: अवधि/संचयी अधिक-मात्रा, इकाई-मूल्य ड्रिफ्ट (वैकल्पिक `price_tolerance_bps` के साथ), डुप्लिकेट BOQ कोड (केवल पहली पंक्ति गिनी जाती है), अनुपस्थित बेसलाइन आइटम, अनुबंध मात्रा विसंगतियाँ और संचयी `<` अवधि विसंगतियों को चिह्नित करता है।
- **Excel-तैयार ऑडिट वर्कशीट**: `progress_export` पंक्ति संख्या, बाइट आकार और `sha256` के साथ `$DSH_HOME/dsh-progress-payment/exports/` में UTF-8 BOM CSV लिखता है।

## यह कैसे काम करता है

![dsh-progress-payment workflow diagram](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest` घोषणा और वैकल्पिक बेसलाइन CSV को SHA-256 डाइजेस्ट के साथ इन-मेमोरी सत्र बैच में पार्स करता है; `progress_audit` मात्रा, इकाई मूल्य, डुप्लिकेट और संचयी अनुपातों का मिलान करता है; `progress_export` ऑडिट को फिर से चलाता है और समीक्षा CSV लिखता है।

![dsh-progress-payment quickstart terminal output](docs/assets/quickstart.png)

## कमांड, टूल और UI

यह केवल होस्ट-स्तरीय टूल प्लगइन है जिसमें कोई स्लैश कमांड, वेब रूट या क्लाइंट UI स्लॉट नहीं है। यह 3 टूल पंजीकृत करता है:

| टूल | जोखिम स्तर | विवरण |
|---|---|---|
| `progress_ingest` | R0 केवल-पठन | घोषणा और वैकल्पिक अनुबंध बेसलाइन CSV को सत्र मेमोरी में लोड करता है, `batch_id` और SHA-256 लौटाता है |
| `progress_audit` | R0 केवल-पठन | पूर्णांक सेंट में अवधि/संचयी राशियों और अनुपातों का ऑडिट करता है और संरचित समस्याएँ लौटाता है |
| `progress_export` | R1 स्थानीय लेखन | ऑडिट फिर से चलाता है और `sha256` के साथ `exports/` में UTF-8 BOM समीक्षा CSV निर्यात करता है |

पैरामीटर, CSV हेडर और समस्या कोड के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

किसी Schemastery कॉन्फ़िगरेशन कुंजी की आवश्यकता नहीं है। निर्यात रूट ओवरराइड करने के लिए `DSH_PROGRESS_PAYMENT_HOME` (डिफ़ॉल्ट `$DSH_HOME/dsh-progress-payment`) सेट करें, और आवश्यकता होने पर `progress_audit` / `progress_export` को `price_tolerance_bps` (डिफ़ॉल्ट `0`) पास करें। पूर्ण विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **ऑफ़लाइन और शून्य निर्भरताएँ**: शून्य रनटाइम निर्भरताएँ, कोई नेटवर्क या LLM कॉल नहीं। स्रोत CSV केवल-पठन रहते हैं, बैच केवल सत्र मेमोरी में रहते हैं, और केवल `progress_export` ही `$DSH_HOME/dsh-progress-payment/exports/` में लिखता है।
- **इनपुट फ़ॉर्मेट**: केवल UTF-8 (BOM के साथ या बिना) CSV स्वीकार करता है; Excel `.xlsx`, PDF और स्कैन को पहले CSV में निर्यात किया जाना चाहिए। पंक्ति योग JavaScript सुरक्षित पूर्णांकों के भीतर फिट होने चाहिए।
- **ऑडिट दायरा**: केवल मात्रा, इकाई मूल्य और डुप्लिकेट का मिलान करता है; परिवर्तन, दावे, गुणवत्ता कटौती, कर दरें या भुगतान अनुपात तय नहीं करता।

## संगतता

| आयाम | आवश्यकता |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25 || >=26.13.1` |
| रनटाइम निर्भरताएँ | कोई नहीं (शून्य रनटाइम निर्भरताएँ) |
| प्लेटफ़ॉर्म | DSH चलाने वाला कोई भी वातावरण (शुद्ध ESM) |

## एक्सटेंशन और उन्नत उपयोग

- **इकाई-मूल्य सहिष्णुता**: जब छोटे राउंडिंग अंतर स्वीकार्य हों तो `progress_audit` और `progress_export` को `price_tolerance_bps` (बेसिस पॉइंट्स में) पास करें।
- **मात्रा और AP वर्कफ़्लो**: घोषित मात्राओं की `dsh-ifc-qto` टेकऑफ़ से क्रॉस-जाँच करें और स्वीकृत बिलिंग शीट को डाउनस्ट्रीम `dsh-ap-three-way` पर भेजें।

## अक्सर पूछे जाने वाले प्रश्न

**ऑडिट की गई अवधि राशि घोषित योग से भिन्न क्यों है?**  
जब अनुबंध बेसलाइन प्रदान की जाती है, तो अवधि राशियों की अनुबंध इकाई मूल्य पर पुनर्गणना की जाती है, और घोषित व अनुबंध कुल के साथ `price_adjustment_cents` की रिपोर्ट की जाती है।

**क्या डुप्लिकेट BOQ आइटम दो बार गिने जाते हैं?**  
नहीं। अवधि कुल में केवल पहली प्रविष्टि शामिल की जाती है; बाद के डुप्लिकेट `E_PROGRESS_DUP_ITEM` उत्पन्न करते हैं और निर्यात की गई वर्कशीट में बहिष्कृत चिह्नित किए जाते हैं।

**क्या यह सीधे `.xlsx` फ़ाइलें पढ़ सकता है?**  
नहीं। `progress_ingest` कॉल करने से पहले Excel से स्प्रेडशीट को CSV UTF-8 के रूप में निर्यात करें।

## इकोसिस्टम और अंतरसंचालनीयता

- `progress_*` टूल नेमस्पेस का उपयोग करता है और [dsh-ifc-qto](https://github.com/PerryLink/dsh-ifc-qto) तथा [dsh-ap-three-way](https://github.com/PerryLink/dsh-ap-three-way) के साथ जुड़ता है।
- पूर्ण 99-प्लगइन PerryLink DSH कैटलॉग के लिए [docs/family.md](docs/family.md) देखें।

## विकास और लाइसेंस

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check` `lint`, `typecheck`, `test`, और `gate` चलाता है। [Apache License 2.0](LICENSE) के तहत लाइसेंस प्राप्त (`NOTICE` और `THIRD-PARTY-NOTICES` भी देखें)। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।

<!-- automd:footer -->
<!-- /automd:footer -->
