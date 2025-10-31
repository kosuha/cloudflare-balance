# Balance Cloudflare Backend

Cloudflare Workers 기반으로 자산 포트폴리오 기록 앱의 API, 실시간 스트림, 스케줄 작업을 처리하는 백엔드 프로젝트입니다. Cloudflare 플랫폼의 각 스토리지와 런타임을 조합해 에지에서 빠른 응답과 안정적인 데이터 저장을 목표로 합니다.

## 아키텍처 개요

- **Cloudflare Workers**: `/api/*`, `/sse`, `/ws` 경로를 단일 코드베이스에서 라우팅합니다.
- **Durable Objects**: 포트폴리오별 실시간 채널을 고정하여 순차 처리와 브로드캐스트를 담당합니다.
- **Cloudflare KV**: 시세·세션 등의 초단기 캐시를 저장해 빠른 조회를 지원합니다.
- **Cloudflare D1**: 포트폴리오 기록, 알림 규칙 등 영속 데이터 저장을 담당합니다.
- **Cloudflare R2**: 장기 보관 로그 및 분석 리포트를 저장합니다.
- **Cron Triggers**: 백필, 데이터 정리, 모니터링 등 주기 작업을 실행합니다.

## 디렉터리 구조

```
cloudflare/
├─ src/
│  ├─ durable-objects/   # Durable Object 구현체
│  ├─ handlers/          # (향후) 공통 비즈니스 로직 핸들러
│  ├─ repositories/      # KV, D1, R2 래퍼 모듈
│  ├─ routes/            # 엔드포인트별 라우터
│  ├─ utils/             # 응답/스트림 등 공용 유틸리티
│  ├─ workflows/         # Cron 등 비동기 작업 엔트리
│  └─ types/             # Env, 메시징 등 타입 정의
├─ wrangler.toml         # Workers 및 바인딩 설정
├─ package.json          # npm 스크립트 및 의존성 정의
├─ tsconfig.json         # TypeScript 설정
└─ README.md
```

## 실행 스크립트

- `npm install` – 개발 의존성 설치
- `npm run dev` – 로컬 개발 서버 실행 (`wrangler dev`)
- `npm run typecheck` – TypeScript 타입 검사
- `npm run deploy` – Cloudflare에 배포
- `npm run build` – 배포 전 검증(dry-run) 번들 출력

## 바인딩 설정

`wrangler.toml`에는 다음 바인딩이 정의되어 있습니다. 실제 값을 배포 전 반드시 교체하세요.

| 바인딩 | 설명 | 비고 |
| ------ | ---- | ---- |
| `KV_CACHE` | 가격·세션 캐시 저장용 KV 네임스페이스 | `id`, `preview_id` 갱신 필요 |
| `D1_MAIN` | 포트폴리오 영속 데이터용 D1 데이터베이스 | `database_id` 갱신 필요 |
| `R2_ARCHIVE` | 로그/백업 저장용 R2 버킷 | `bucket_name`을 실제 버킷 이름으로 설정 |
| `PORTFOLIO_HUB` | Durable Object 네임스페이스 | 첫 배포 시 `migrations` 태그 유지 |
| `API_VERSION` | 런타임 환경 변수 | 필요 시 Stage 별 버전 문자열 지정 |

### Stage 별 예시

`wrangler.toml`의 기본 설정은 공통 Stage에 사용됩니다. Stage 분리를 원할 경우 `[[env.dev.kv_namespaces]]`, `[[env.prod.d1_databases]]` 등 환경별 섹션을 추가하세요.

## 향후 구현 계획 (TODO)

- Durable Object 내부에 포트폴리오별 소켓 세션 레지스트리 구현
- KV 캐시 TTL 정책 및 키 네이밍 전략 확정
- D1 스키마 정의 및 마이그레이션 디렉터리 추가
- Cron 워크플로우에서 D1→R2 백업, 알림 재평가 작업 구현
- 인증/권한 관리 레이어 설계 (API 키 또는 JWT)
- 실시간 데이터 소스 연동 및 브로커 인터페이스 구체화

## 참고 자료

- `cloudflare-backend-stack.md` (cloudflare-balance/docs/cloudflare-backend-stack.md): Cloudflare 기반 백엔드 스택 개요 및 운영 가이드
- [Cloudflare Workers 문서](https://developers.cloudflare.com/workers/)
- [Cloudflare D1 문서](https://developers.cloudflare.com/d1/)
- [Cloudflare R2 문서](https://developers.cloudflare.com/r2/)
