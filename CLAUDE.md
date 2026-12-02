# CLAUDE.md — 전문 뉴스 브리핑 프로젝트 영구 지침

## 프로젝트
- 루트: 이 저장소 폴더 (현재 PC: `D:\AI_Company\projects\daily-brief`, AI Company 산하 프로젝트). 스크립트는 상대 경로로 동작한다.
- 공개 주소: https://crimsontiger84.github.io/daily-brief/ (GitHub `Crimsontiger84/daily-brief`, Pages main 브랜치 루트)
- 목적: 매일 아침 갱신되는 개인 전문 뉴스 대시보드를 GitHub Pages로 배포
- 분야: Golf & Sports Tech(사업 비중 우선) / AI Agents & LLM / US-Korea Macro Economy / Science & Research
- 상위 규칙: `D:\AI_Company\CLAUDE.md`(본부장 체계, 상황실 기록, 대표 승인)가 함께 적용된다.

## 역할 분담
| 담당 | 책임 | 소유 파일 |
|---|---|---|
| Claude Code(본부장) | 아키텍처 관리, 스키마 검증, GitHub Pages 배포 | `CLAUDE.md`, `SPEC.md`, `schema.json`, `scripts\*`, `.claudeignore`, `.claude\settings.json` |
| Antigravity (앱) | UI 구현·수정 | `index.html`, `app.js`, `*.css` |
| Antigravity (일일 리서치) | 웹 리서치, 뉴스 데이터 작성 | `data\news.json` |

### 이 PC의 리서치 실행 방식 (2026-12-02 PC 이전 시 결정)
- 예전 PC는 `agy -p` 무인 실행(`scripts\run_daily_pipeline.ps1`)으로 매일 갱신했다.
- 이 PC는 회사 관리 Windows라 agy 헤드리스 샌드박스를 못 쓴다(루트 CLAUDE.md "agy 헤드리스(보류)" 참조).
  따라서 일일 리서치는 AI Company 브리지(`D:\AI_Company\bridge\agent_tasks`)로 대기 모드 Antigravity에 위임한다.
- 실행기: `scripts\run_daily_bridge.py` (`--check-only`, `--force`, `--wait-minutes`). 로그는 `logs\bridge_*.log`.
- 스케줄: 작업 스케줄러 `DailyBrief-Bridge` — 매일 07:30 + 로그온 시 따라잡기(오늘 갱신분이 있으면 건너뜀). 등록은 `scripts\register_daily_task.ps1`.
- 전제: 07:30에 PC가 켜져 있고 Antigravity가 `wait_task.py` 대기 중이어야 한다. 아니면 상황실에 "대기 모드 재개" 요청이 뜨고 90분 후 중단된다.
- Windows가 업데이트되어 agy 샌드박스가 풀리면 `run_daily_pipeline.ps1`(agy 방식)로 되돌린다.

## Claude 금지 사항
1. UI 직접 코딩 금지 — `index.html`, `app.js`, `*.css`를 작성·수정·열람하지 않는다.
2. 웹 리서치 직접 수행 금지 — 뉴스 검색·요약은 Antigravity 몫이다.
3. `data\*.json`을 직접 읽거나 쓰지 않는다. 데이터 상태는 `python scripts\validate_and_deploy.py --check` 출력으로만 확인한다.
4. UI·데이터 변경이 필요하면 `SPEC.md`(리비전 추가) 또는 `schema.json`을 고쳐 Antigravity에 지시한다.

## 토큰 원칙
- 목표: 사용량 30% 이하. 응답은 짧게, 보고는 요약으로.
- 큰 파일 내용 대신 검증 스크립트의 결과(통과/오류 목록)만 본다.

## 작업 흐름
1. 리서치 → Antigravity가 `data\news.json` 갱신 (이 PC: `scripts\run_daily_bridge.py` / agy 가능 PC: `scripts\run_daily_pipeline.ps1`)
2. `scripts\validate_and_deploy.py` → `schema.json` 기준 검증 + 모든 `source_url` 실제 접속 검사 (검색 리다이렉트는 최종 URL로 자동 변환, 404 등은 FAIL, 403 등 봇 차단은 경고)
3. 실패 시 오류 목록을 Antigravity에 넘겨 수정시키고 다시 검증 (최대 2회). 그래도 실패하면 배포하지 않는다.
4. 통과 시 `git add .` → `git commit -m "chore: daily market briefing update"` → `git push origin main`
5. 단계마다 상황실에 기록한다(`D:\AI_Company\bridge\office_log.py`: 조사=02, 검토=06).
6. 로컬 미리보기: 루트 `.claude/launch.json`의 `daily-brief`(포트 8010). 대표 보고용 캡처는 `bridge/snap.py http://127.0.0.1:8010/`.

## 변경 규칙
- 스키마를 바꾸면 `schema.json`, `SPEC.md`, 검증 스크립트를 함께 맞춘다.
- 배포 브랜치는 `main`, GitHub Pages 소스는 `main` 브랜치 루트(`/`).
- 일일 자동 갱신은 한 PC에서만 돌린다(두 PC 동시 푸시 금지).
