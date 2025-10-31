# ☁️ Cloudflare 기반 백엔드 스택

Balance의 서버리스·에지 백엔드는 Cloudflare 플랫폼 위에서 동작하며, 자산 데이터 스트리밍과 기록 서비스를 위한 API, 실시간 연결, 캐싱, 영속 저장소를 조합해 구성됩니다. 아래 표는 주요 역할과 사용 기술을 정리한 것입니다.

| 역할 | 기술 | 설명 |
| --- | --- | --- |
| API / Stream 엔드포인트 | **Cloudflare Workers** | `/api`, `/sse`, `/ws` 등 HTTP·스트리밍 요청을 처리하는 에지 함수 |
| 실시간 연결 관리 | **Durable Objects** | WebSocket 허브 및 브로드캐스트, 클러스터 간 세션 동기화 |
| 캐시 스토리지 | **Cloudflare KV** | 시세·김프 스냅샷 캐시(1~5초 TTL)와 세션 토큰 저장 |
| 영속 데이터 | **Cloudflare D1 (SQLite)** | 캔들 데이터, 알림 규칙, 감시 로그, 백필 결과 저장 |
| 파일·백업 저장소 | **Cloudflare R2** | 장기 로그, 분석 리포트, 데이터 아카이브 |
| 스케줄러 | **Cron Triggers** | 주기적 수집, 정리, 백필 및 장애 복구 작업 실행 |

---

## 1. 아키텍처 개요

- **에지 우선 라우팅**: Cloudflare Workers가 전면에서 라우팅을 담당해 API·SSE·WebSocket을 단일 코드베이스에서 처리합니다.
- **상태ful 연결 격리**: Durable Objects가 실시간 채널을 세분화해 브로드캐스트와 세션 관리를 일관되게 제공합니다.
- **다층 저장 전략**: 읽기 성능을 위해 KV에 초단기 캐시를 두고, 안정성이 필요한 데이터는 D1과 R2에 보존합니다.
- **스케줄 기반 보조 작업**: Cron Triggers가 백필·정리·알림 재평가 등의 오프라인 작업을 담당합니다.

## 2. 구성요소 상세

### 2.1 Cloudflare Workers
- 에지 위치에서 밀리초 단위 응답을 제공하며, 라우터 레이어로 활용합니다.
- `/api/*` REST 엔드포인트, `/sse` 서버 전송 이벤트, `/ws` WebSocket 업그레이드를 한곳에서 관리합니다.
- Durable Object 인스턴스와 KV/D1/R2 바인딩을 통해 상태ful 리소스와 상호작용합니다.

### 2.2 Durable Objects
- 포트폴리오별 채널 또는 사용자별 세션을 하나의 Durable Object 인스턴스로 고정해 순차 처리를 보장합니다.
- Workers와 WebSocket 메시지를 주고받아 실시간 브로드캐스트, 구독 상태 유지, 재연결 처리를 담당합니다.
- KV에 저장된 구독 메타데이터(예: 알림 규칙)와 연동해 특정 이벤트를 필요한 채널에만 전송합니다.

### 2.3 Cloudflare KV
- 1~5초 TTL 캐시로 최신 시세, 김치 프리미엄, 대시보드 요약 수치를 휘발성 저장합니다.
- Durable Object 또는 Worker가 읽기/쓰기하며, 빠른 응답을 위해 가능하면 KV HIT을 우선합니다.
- 짧은 TTL이 필요한 토큰·세션 정보를 임시 저장해 재인증 비용을 줄입니다.

### 2.4 Cloudflare D1 (SQLite)
- 포트폴리오 캔들, 사용자 정의 알림 규칙, 이벤트 로그를 영속적으로 보관합니다.
- Workers에서 `PreparedStatement` 패턴으로 접근해 SQL 주입 위험을 줄이고, 배치 작업은 Cron Triggers가 담당합니다.
- 스키마 마이그레이션은 Wrangler 또는 GitHub Action을 활용해 단계적으로 배포합니다.

### 2.5 Cloudflare R2
- 장기 보관이 필요한 로그, 리포트, 사용자 제공 파일을 저장하며 비용을 절감합니다.
- D1 백업 스냅샷을 주기적으로 업로드해 장애 복구 시 활용합니다.
- 오프라인 분석 파이프라인과도 호환되는 S3 호환 API를 제공합니다.

### 2.6 Cron Triggers
- 초단위 실시간 수집은 Workers가 처리하되, 분/시간 단위의 리밸런싱, 데이터 정리, D1→R2 백업 등을 Cron Triggers로 예약합니다.
- 장애 감시 작업(예: Durable Object 인스턴스 수, KV MISS 비율)을 정기적으로 계산하여 알림 시스템과 연동합니다.

## 3. 운영 가이드라인

- **배포**: Wrangler를 사용해 Workers·Durable Objects·Bindings를 동시 배포하고, Stage 별로 KV 네임스페이스를 분리합니다.
- **관측성**: Logpush/Workers Analytics API로 호출량과 지연을 추적하고, Durable Object 로그는 R2에 주기적으로 적재합니다.
- **장애 대응**: KV 미스율이 급증하면 D1에서 재로딩, D1 장애 시 R2 백업을 복구 소스로 사용합니다.
- **보안**: 환경 변수는 Workers Secrets로 관리하며, R2 접근 키는 최소 권한 원칙을 적용합니다.

## 4. 확장 아이디어

- **릴레이 네트워크 확장**: Durable Object 샤딩 전략을 도입해 사용자 수 증가에도 균형 있게 분산합니다.
- **캐시 계층 강화**: KV 외에 Cloudflare Cache API를 조합해 정적 응답 TTL을 분리 관리합니다.
- **알림 채널 추가**: Cron Triggers와 Workers를 이용해 이메일·푸시 알림 큐를 확장하고, R2에 발송 기록을 보관합니다.
- **모니터링 자동화**: D1에 운영 메트릭 테이블을 추가해 SLA 위반 여부를 시각화하고 경보 기준을 정교화합니다.
