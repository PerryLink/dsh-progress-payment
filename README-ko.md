# dsh-progress-payment

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` 기본 PTC 모드 지원) · Node `^24.22.3 || >=26.13.1` · 무의존성, 정수 센트 계산, 네트워크 미사용
<!-- /automd:compat -->

![dsh-progress-payment 도구 결과 카드 스크린샷](docs/assets/dsh-progress-payment-tool-card-2026-12-13.png)

## 개요

`dsh-progress-payment`는 DeepSeek Harness용 로컬 공사 기성금(진도금) 심사 플러그인입니다. 금기 신고 CSV와 선택적 계약 기준 CSV를 대조해 초과 물량, 단가 불일치, 중복 항목, 누적 비율 이상을 정수 센트 연산으로 정확히 계산하고 UTF-8 BOM 및 SHA-256 체크섬이 포함된 심사 조서 CSV를 내보냅니다.

## 빠른 시작

1. 플러그인 설치:

```sh
dsh plugin --profile web add dsh-progress-payment
```

2. 최소 설정(`cordis.patch.yml`, 플러그인 설정 키 불필요):

```yaml
- insert:
    - id: dsh-progress-payment
      name: dsh-progress-payment
```

3. 내장 샘플 검증:

```sh
node samples/quickstart/run.mjs --check
```

제거 명령: `dsh plugin --profile web remove dsh-progress-payment`.

**첫 실행 프롬프트 예시**: *"`dsh-progress-payment`로 이번 기성금 신고서와 계약 기준 CSV를 대조해 초과 물량, 단가 편차, 감액 금액을 정리해 줘."*

## 핵심 기능

- **계약 기준 우선 산정**: 계약 기준 CSV가 제공되면 계약 물량과 계약 단가를 기준으로 재산정하고 `E_PROGRESS_CONTRACT_MISMATCH`, `E_PROGRESS_PRICE_MISMATCH` 및 `price_adjustment_cents`를 출력합니다.
- **정수 센트 무오차 계산**: 수량 소수 3자리, 단가 소수 2자리까지 지원하며 모든 금액을 정수 센트로 반올림해 부동소수점 오차를 방지합니다.
- **6대 핵심 심사 항목**: 금기/누적 초과 물량, 단가 편차(`price_tolerance_bps` 허용 오차 지원), 중복 항목(첫 행만 합산), 기준 누락, 계약 물량 불일치, 누적 `<` 금기 이상을 점검합니다.
- **검토 조서 CSV 내보내기**: `progress_export`가 UTF-8 BOM CSV를 `$DSH_HOME/dsh-progress-payment/exports/`에 저장하고 행 수와 `sha256`을 반환합니다.

## 동작 원리

![dsh-progress-payment 심사 흐름도](docs/assets/dsh-progress-payment-flow-v5-light.svg)

`progress_ingest`가 신고·기준 CSV를 세션 메모리 배치로 적재하고 SHA-256을 계산하며, `progress_audit`이 물량·단가·중복·누적 비율을 검증하고, `progress_export`가 재심사 후 조서 CSV를 출력합니다.

![dsh-progress-payment quickstart 터미널 출력](docs/assets/quickstart.png)

## 명령어, 도구 및 UI

별도의 슬래시 명령어, 웹 라우트, 클라이언트 UI 패널 없이 3개의 호스트 도구를 제공합니다:

| 도구 | 위험 등급 | 설명 |
|---|---|---|
| `progress_ingest` | R0 읽기 전용 | 신고 CSV와 계약 기준 CSV를 세션 메모리에 적재하고 `batch_id`와 SHA-256 반환 |
| `progress_audit` | R0 읽기 전용 | 금기/누적 금액과 누적 비율을 정수 센트로 검증하고 문제 목록 출력 |
| `progress_export` | R1 로컬 쓰기 | 재심사 후 UTF-8 BOM 조서 CSV를 `exports/`로 내보내고 `sha256` 반환 |

전체 매개변수, CSV 헤더 규칙, 오류 코드는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

Schemastery 설정 키는 필요하지 않습니다. 환경 변수 `DSH_PROGRESS_PAYMENT_HOME`(기본 `$DSH_HOME/dsh-progress-payment`)으로 내보내기 경로를 지정할 수 있으며, `progress_audit`/`progress_export` 호출 시 `price_tolerance_bps`(기본 `0`)로 단가 허용 오차를 조정합니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **완전 로컬·무의존성**: 외부 런타임 의존성, 네트워크 요청, 모델 호출 없음. 원본 CSV는 읽기 전용이며 `progress_export`만 `$DSH_HOME/dsh-progress-payment/exports/`에 씁니다.
- **입력 형식 제한**: UTF-8(BOM 포함/미포함) CSV만 지원하며 `.xlsx`나 PDF는 먼저 CSV로 내보내야 합니다.
- **심사 범위 제한**: 물량·단가·중복 항목 대조만 수행하며 설계변경, 클레임, 품질 공제, 세율, 지급 비율은 판정하지 않습니다.

## 호환성

| 항목 | 요구 사항 |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` 기본 PTC 모드 지원) |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| 런타임 의존성 | 없음(제로 의존성) |
| 플랫폼 | DSH를 지원하는 모든 환경(순수 ESM) |

## 확장 및 고급 활용

- **단가 허용 오차**: `progress_audit` 및 `progress_export`에 `price_tolerance_bps`(만분율)를 전달할 수 있습니다.
- **물량·3자 대사 연계**: `dsh-ifc-qto` 물량 산출 및 `dsh-ap-three-way` 지급 전 대사와 연계할 수 있습니다.

## FAQ

**금기 금액이 신고서 단순 합계와 다른 이유는 무엇인가요?**
계약 기준이 제공되면 계약 단가로 재계산하며 신고 합계, 계약 합계 및 `price_adjustment_cents`를 함께 보고합니다.

**중복 항목이 이중 합산되나요?**
아니요. 첫 번째 행만 합산되며 이후 중복 행은 `E_PROGRESS_DUP_ITEM`으로 표시되고 제외됩니다.

**Excel `.xlsx` 파일을 바로 전달할 수 있나요?**
아니요. Excel에서 「CSV UTF-8」로 저장한 뒤 `progress_ingest`를 호출하세요.

## 생태계 및 상호운용

- `progress_*` 네임스페이스를 사용하며 `dsh-ifc-qto`, `dsh-ap-three-way`와 함께 활용할 수 있습니다.
- 전체 PerryLink DSH 플러그인 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run build
node samples/quickstart/run.mjs --check
```

`pnpm run check`는 `lint`, `typecheck`, `test`, `check:readmes`, `gate`를 순차 실행합니다. [Apache License 2.0](LICENSE) 라이선스를 따릅니다(`NOTICE`, `THIRD-PARTY-NOTICES` 참고).
