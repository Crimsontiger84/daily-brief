"""데일리 브리프 일일 갱신 — AI Company 브리지 방식 (agy 헤드리스를 쓸 수 없는 PC용).

흐름: git pull → (오늘 이미 갱신됐으면 건너뜀) → bridge/agent_tasks 에 리서치 지시서 작성
     → 대기 모드 Antigravity가 data/news.json 작성 후 .done 생성 → 검증(--check)
     → 실패 시 오류 목록으로 수정 지시(최대 2회) → 통과 시 validate_and_deploy.py --no-links 로 커밋·푸시.
단계마다 상황실(logs/office_events.jsonl)에 기록한다.

사용법: python scripts/run_daily_bridge.py [--force] [--check-only] [--wait-minutes 90]
작업 스케줄러: register_daily_task.ps1 참고.
"""
import argparse
import json
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
COMPANY = REPO.parent.parent  # D:\AI_Company
BRIDGE = COMPANY / "bridge"
TASKS = BRIDGE / "agent_tasks"
HEARTBEAT = BRIDGE / "antigravity_heartbeat.json"
NEWS = REPO / "data" / "news.json"
LOG_DIR = REPO / "logs"
VENV_PY = COMPANY / ".venv" / "Scripts" / "python.exe"
PY = str(VENV_PY if VENV_PY.exists() else Path(sys.executable))

LOG_DIR.mkdir(exist_ok=True)
LOG_FILE = LOG_DIR / f"bridge_{datetime.now():%Y%m%d_%H%M%S}.log"
for s in (sys.stdout, sys.stderr):
    try:
        s.reconfigure(encoding="utf-8")
    except (AttributeError, ValueError):
        pass


def say(msg):
    line = f"[{datetime.now():%H:%M:%S}] {msg}"
    print(line, flush=True)
    with LOG_FILE.open("a", encoding="utf-8") as f:
        f.write(line + "\n")


def office(role, status, msg, preview=""):
    """상황실 기록. 실패해도 파이프라인은 계속한다."""
    try:
        args = [PY, str(BRIDGE / "office_log.py"), role, status, msg] + ([preview] if preview else [])
        subprocess.run(args, cwd=COMPANY, capture_output=True, timeout=30)
    except (OSError, subprocess.SubprocessError):
        pass


def run(cmd, timeout=900):
    r = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True, encoding="utf-8",
                       errors="replace", timeout=timeout, env={**__import__("os").environ, "PYTHONIOENCODING": "utf-8"})
    out = (r.stdout or "") + (r.stderr or "")
    with LOG_FILE.open("a", encoding="utf-8") as f:
        f.write(out)
    return r.returncode, out


def validate(*extra):
    code, out = run([PY, "scripts/validate_and_deploy.py", *extra])
    summary = next((l for l in out.splitlines() if l.startswith(("PASS", "FAIL", "[ERROR]"))), out.strip()[-200:])
    return code, out, summary


def updated_today():
    try:
        stamp = json.loads(NEWS.read_text(encoding="utf-8-sig")).get("updated_at", "")
        return str(stamp).startswith(datetime.now().strftime("%Y-%m-%d"))
    except (OSError, ValueError):
        return False


def antigravity_age_min():
    try:
        hb = json.loads(HEARTBEAT.read_text(encoding="utf-8"))
        return (datetime.now() - datetime.strptime(hb["last_seen"], "%Y-%m-%d %H:%M:%S")).total_seconds() / 60
    except (OSError, ValueError, KeyError):
        return None


REPO_REL = REPO.relative_to(COMPANY).as_posix()

RESEARCH = f"""작업 폴더는 `{REPO_REL}` 이다. 그 폴더의 `SPEC.md`와 `schema.json`을 먼저 읽어라.
SPEC.md 1장 B의 일일 갱신이다. 웹 검색으로 오늘의 최신 글로벌 뉴스를 찾아 `{REPO_REL}/data/news.json` **하나만** 새로 써라.
- SPEC.md 2장과 schema.json을 정확히 따른다. 5장이 앞 장보다, 5.6이 5장의 나머지보다 우선한다.
- 4개 카테고리(Science & Research 포함), 기사 10~14개, 골프 최소 4개(그중 절반 이상은 골프 사업 뉴스), 같은 매체 최대 2개.
- 각 카테고리에서 그날 가장 화제가 된 뉴스, 미국·영국 매체 위주. 영어 필드(executive_summary_en, english_title, summary_en, pm_insights_en)는 쉬운 영어로.
- korean_title, summary, pm_insights, executive_summary는 한국어. updated_at은 지금 시각(KST, ISO 8601).
- 모든 source_url은 직접 열어 확인한 기사 페이지 주소를 그대로 복사한다. 제목으로 주소를 추측하지 말고, vertexaisearch·grounding-api-redirect 주소는 쓰지 않는다.
- 다 쓰면 `{REPO_REL}` 폴더에서 `python scripts\\validate_and_deploy.py --check --no-links`로 스키마를 확인하고, FAIL이면 지적된 문제를 모두 고쳐 PASS가 나올 때까지 반복한다(원문 링크 실접속 검증은 완료 후 브리지가 1회 수행한다).
- 금지: news.json 외 파일 수정, git 명령, `--check` 없이 validate_and_deploy.py 실행(배포는 본부장 몫)."""

REPAIR = """작업 폴더는 `{repo}` 이다. `{repo}/data/news.json`이 검증을 통과하도록 고쳐라. 먼저 SPEC.md와 schema.json을 읽어라.
검증 오류:
{problems}
- 열리지 않는 source_url은 웹 검색으로 같은 사건의 실제 기사를 찾아 그 페이지 주소를 그대로 넣고 source_name, original_title, published_date도 맞춘다. 실제 기사가 없으면 같은 카테고리의 다른 실제 최신 기사로 바꾸되 id는 유지한다.
- 주소를 추측하지 말고, vertexaisearch·grounding-api-redirect 주소는 쓰지 않는다. 오류 해결에 필요한 부분만 고친다.
- 다 고치면 `python scripts\\validate_and_deploy.py --check --no-links`가 PASS 될 때까지 반복한다(원문 링크 실접속 검증은 브리지가 1회 수행). news.json 외 파일 수정·git 명령 금지."""


def delegate(kind, body, wait_min):
    """bridge/agent_tasks 에 지시서를 쓰고 .done 을 기다린다. 완료되면 True."""
    TASKS.mkdir(exist_ok=True)
    tid = f"{datetime.now():%Y%m%d_%H%M%S_%f}_daily_brief_{kind}"
    task, result, done = (TASKS / f"{tid}.{x}" for x in ("task.md", "result.md", "done"))
    rel = lambda p: p.relative_to(COMPANY).as_posix()  # noqa: E731
    task.write_text(
        f"# 에이전트 작업 {tid}\n\n"
        f"- 역할: 데일리 브리프 뉴스 리서처 (Antigravity)\n"
        f"- 웹 검색: 필수 — 실제 웹을 검색하고 기사 페이지를 직접 열어 확인할 것\n"
        f"- 결과 저장: `{rel(result)}` — 마지막 검증 출력의 PASS/FAIL 줄과 기사 수만 짧게\n"
        f"- 완료 신호: 결과 저장 후 `{rel(done)}` 파일 생성 (내용 비워도 됨)\n\n"
        f"## 지시\n\n{body}\n", encoding="utf-8")
    say(f"위임: {rel(task)}")
    office("02_research_lead", "WAITING", f"Antigravity에 데일리 브리프 {kind} 위임", rel(task))
    age = antigravity_age_min()
    if age is None or age > 30:
        say(f"경고: Antigravity 하트비트가 오래됨({age and int(age)}분) — 대기 모드 재개 필요")
        office("01_director", "WAITING", "Antigravity 대기 모드가 아님 — PC의 Antigravity에 '대기 모드 재개' 입력 필요")
    start, warned = time.time(), 0
    while not done.exists():
        el = time.time() - start
        if el > wait_min * 60:
            done.write_text("cancelled: timeout", encoding="utf-8")  # 늦게 착수하지 않도록 닫는다
            say(f"시간 초과({wait_min}분) — 작업 취소")
            office("02_research_lead", "REJECTED", f"Antigravity 응답 없음({wait_min}분) — 데일리 브리프 갱신 중단")
            return False
        if el > (warned + 1) * 600:
            warned += 1
            office("02_research_lead", "WAITING", f"Antigravity 리서치 진행 대기 {warned * 10}분 경과")
        time.sleep(5)
    note = result.read_text(encoding="utf-8").strip()[:300] if result.exists() else ""
    say(f"Antigravity 완료: {note}")
    office("02_research_lead", "DONE", f"데일리 브리프 {kind} 완료", note)
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="오늘 이미 갱신됐어도 다시 리서치")
    ap.add_argument("--check-only", action="store_true", help="검증까지만, 커밋·푸시 안 함")
    ap.add_argument("--wait-minutes", type=int, default=90, help="Antigravity 작업당 대기 한도")
    ap.add_argument("--max-repairs", type=int, default=2)
    a = ap.parse_args()

    say(f"시작: {REPO}")
    code, out = run(["git", "pull", "--rebase", "--autostash", "origin", "main"], timeout=120)
    if code != 0:
        say(f"git pull 실패 — 중단:\n{out.strip()}")
        office("01_director", "REJECTED", "데일리 브리프: git pull 실패로 중단", out.strip()[:300])
        return 3
    if not a.force and updated_today():
        say("오늘 이미 갱신됨 — 건너뜀 (--force로 재실행)")
        return 0

    office("01_director", "WORKING", "[RUN_START] 데일리 브리프 아침 갱신")
    before = NEWS.stat().st_mtime if NEWS.exists() else 0
    if not delegate("research", RESEARCH, a.wait_minutes):
        return 1
    if not NEWS.exists() or NEWS.stat().st_mtime <= before:
        say("news.json이 갱신되지 않음 — 배포 안 함")
        office("01_director", "REJECTED", "데일리 브리프: news.json 미갱신, 배포 안 함")
        return 1

    office("06_qa_publisher", "WORKING", "news.json 스키마·링크 검증")
    code, out, summary = validate("--check")
    for n in range(1, a.max_repairs + 1):
        if code != 1:
            break
        problems = "\n".join(l.strip() for l in out.splitlines() if l.startswith("  - "))
        say(f"검증 실패 → 수정 지시 {n}/{a.max_repairs}: {summary}")
        office("06_qa_publisher", "REJECTED", f"검증 실패 → 수정 지시 {n}회차", summary)
        if not delegate(f"repair{n}", REPAIR.format(repo=REPO_REL, problems=problems), a.wait_minutes):
            return 1
        code, out, summary = validate("--check")
    if code != 0:
        say(f"검증 최종 실패 — 배포 안 함: {summary}")
        office("06_qa_publisher", "REJECTED", "검증 최종 실패 — 배포 안 함", summary)
        return code
    office("06_qa_publisher", "APPROVED", f"검증 통과: {summary}")

    if a.check_only:
        say("check-only: 배포 생략")
        office("01_director", "DONE", "데일리 브리프 검증 완료(배포 생략)")
        return 0
    sync_code, sync_out = run([PY, "scripts/sync_archive_and_feeds.py", "--sync-today"], timeout=120)
    if sync_code != 0:
        say(f"아카이브·피드 갱신 실패:\n{sync_out.strip()[-400:]}")
        office("06_qa_publisher", "REJECTED", "데일리 브리프 아카이브·피드 갱신 실패", sync_out.strip()[-300:])
        return sync_code
    say(sync_out.strip() or "아카이브·피드 갱신 완료")
    code, out, _ = validate("--deploy-only")
    if code != 0:
        say(f"배포 실패:\n{out.strip()[-500:]}")
        office("06_qa_publisher", "REJECTED", "데일리 브리프 배포 실패", out.strip()[-300:])
        return code
    say("배포 완료")
    office("06_qa_publisher", "DONE", "GitHub Pages 배포 완료", "https://crimsontiger84.github.io/daily-brief/")
    office("01_director", "DONE", "전체 업무 완료 — 데일리 브리프 아침 갱신")
    return 0


if __name__ == "__main__":
    sys.exit(main())
