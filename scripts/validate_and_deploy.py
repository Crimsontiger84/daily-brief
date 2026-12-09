#!/usr/bin/env python3
"""data/news.json 을 schema.json 기준으로 검증하고, 통과하면 GitHub 로 배포한다.

사용법:
    python scripts\\validate_and_deploy.py              # 검증 + 링크 검사 + git add/commit/push
    python scripts\\validate_and_deploy.py --check      # 검증 + 링크 검사만 (배포 안 함)
    python scripts\\validate_and_deploy.py --no-links   # 링크 검사 생략 (오프라인용)
    python scripts\\validate_and_deploy.py --no-cache   # 24시간 403/429 쿨다운 캐시 무시

링크 검사: 각 기사의 source_url 에 실제 HTTP 요청을 보낸다.
  - 데일리 브리프 기사 source_url 은 예외(항상 매번 확인) 대상이므로 2xx/3xx 캐시로 건너뛰지 않는다.
  - 기존과 동일한 URL 의 봇 차단 403/429 는 logs/url_cache.json 기준 24시간 쿨다운(하루 1회만 요청)한다.
  - 실패(404/410/5xx/연결 실패)는 캐시하지 않는다.
  - 구글 검색 리다이렉트(grounding-api-redirect) 주소는 최종 도착 URL 로 바꿔 news.json 에 저장한다.
  - 404/410, 없는 도메인, 연결 실패, 리다이렉트 해석 실패는 FAIL.
  - 401/403/429/5xx/시간 초과는 봇 차단일 수 있어 경고만 한다 (브라우저에서는 열리는 경우가 많다).

종료 코드: 0 성공 / 1 검증 실패 / 2 파일·환경 문제 / 3 git 실패
표준 라이브러리만 사용한다.
"""
import json
import os
import re
import shutil
import socket
import ssl
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEWS_PATH = os.path.join(ROOT, "data", "news.json")
ARCHIVE_DIR = os.path.join(ROOT, "data", "archive")
ARCHIVE_INDEX_PATH = os.path.join(ARCHIVE_DIR, "index.json")
SCHEMA_PATH = os.path.join(ROOT, "schema.json")
CACHE_PATH = os.path.join(ROOT, "logs", "url_cache.json")
OK_TTL_SECONDS = 7 * 24 * 3600
COOLDOWN_TTL_SECONDS = 24 * 3600
COMMIT_MESSAGE = "chore: daily market briefing update"
MIN_PER_CATEGORY = 2  # SPEC.md 2.2: 카테고리당 최소 기사 수
# SPEC.md 5.6: 골프 사업 비중을 늘리기 위해 카테고리별 최소치를 따로 둔다.
MIN_BY_CATEGORY = {"Golf & Sports Tech": 4}
MAX_PER_SOURCE = 2  # SPEC.md 5.6: 같은 매체는 하루 최대 2건

LINK_TIMEOUT = 20
LINK_WORKERS = 6
BROKEN_STATUS = {404, 410}
LINK_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/130.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

TYPE_MAP = {
    "string": str,
    "integer": int,
    "number": (int, float),
    "array": list,
    "object": dict,
    "boolean": bool,
}


def check_format(value, fmt):
    """format 키워드 검사. 문제가 있으면 오류 문구, 없으면 None."""
    try:
        if fmt == "date":
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
                raise ValueError
            date.fromisoformat(value)
        elif fmt == "date-time":
            parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
            if parsed.tzinfo is None:
                return "시간대가 없음 (예: 2026-11-13T07:00:00+09:00)"
        elif fmt == "uri":
            if not re.match(r"^https?://[^\s/]+\.[^\s]+$", value):
                raise ValueError
    except ValueError:
        return f"{fmt} 형식이 아님: {value!r}"
    return None


def validate(value, schema, path, errors):
    """schema.json 에서 쓰는 JSON Schema 키워드만 지원하는 소형 검증기."""
    expected = schema.get("type")
    if expected:
        py_type = TYPE_MAP[expected]
        is_bool = isinstance(value, bool) and expected != "boolean"
        if is_bool or not isinstance(value, py_type):
            errors.append(f"{path}: 타입이 {expected} 여야 함 (실제: {type(value).__name__})")
            return

    if "enum" in schema and value not in schema["enum"]:
        errors.append(f"{path}: 허용되지 않는 값 {value!r} (허용: {schema['enum']})")

    if isinstance(value, str):
        if len(value.strip()) < schema.get("minLength", 0):
            errors.append(f"{path}: 너무 짧음 (최소 {schema['minLength']}자, 실제 {len(value.strip())}자)")
        if "pattern" in schema and not re.search(schema["pattern"], value):
            errors.append(f"{path}: 패턴 {schema['pattern']} 불일치: {value!r}")
        if "format" in schema:
            problem = check_format(value, schema["format"])
            if problem:
                errors.append(f"{path}: {problem}")

    if isinstance(value, (int, float)) and not isinstance(value, bool):
        if "minimum" in schema and value < schema["minimum"]:
            errors.append(f"{path}: {schema['minimum']} 이상이어야 함 (실제 {value})")
        if "maximum" in schema and value > schema["maximum"]:
            errors.append(f"{path}: {schema['maximum']} 이하여야 함 (실제 {value})")

    if isinstance(value, list):
        if len(value) < schema.get("minItems", 0):
            errors.append(f"{path}: 항목이 {schema['minItems']}개 이상이어야 함 (실제 {len(value)}개)")
        if "maxItems" in schema and len(value) > schema["maxItems"]:
            errors.append(f"{path}: 항목이 {schema['maxItems']}개 이하여야 함 (실제 {len(value)}개)")
        if "items" in schema:
            for index, item in enumerate(value):
                validate(item, schema["items"], f"{path}[{index}]", errors)

    if isinstance(value, dict):
        props = schema.get("properties", {})
        for key in schema.get("required", []):
            if key not in value:
                errors.append(f"{path}: 필수 필드 '{key}' 누락")
        if schema.get("additionalProperties") is False:
            for key in value:
                if key not in props:
                    errors.append(f"{path}: 스키마에 없는 필드 '{key}'")
        for key, sub_schema in props.items():
            if key in value:
                validate(value[key], sub_schema, f"{path}.{key}", errors)


def extra_checks(news, schema, errors):
    """스키마로 표현하기 어려운 규칙: id 중복, 카테고리 분포, 매체 쏠림."""
    articles = news.get("articles")
    if not isinstance(articles, list):
        return
    seen = {}
    counts = {}
    sources = {}
    for index, article in enumerate(articles):
        if not isinstance(article, dict):
            continue
        article_id = article.get("id")
        if isinstance(article_id, str):
            if article_id in seen:
                errors.append(f"$.articles[{index}].id: '{article_id}' 중복 (articles[{seen[article_id]}] 와 같음)")
            else:
                seen[article_id] = index
        category = article.get("category")
        if isinstance(category, str):
            counts[category] = counts.get(category, 0) + 1
        source = article.get("source_name")
        if isinstance(source, str) and source.strip():
            key = source.strip().lower()
            sources[key] = sources.get(key, 0) + 1
    categories = schema["properties"]["articles"]["items"]["properties"]["category"]["enum"]
    for category in categories:
        minimum = MIN_BY_CATEGORY.get(category, MIN_PER_CATEGORY)
        if counts.get(category, 0) < minimum:
            errors.append(
                f"$.articles: '{category}' 기사가 {minimum}개 이상이어야 함 (실제 {counts.get(category, 0)}개)"
            )
    for source, count in sources.items():
        if count > MAX_PER_SOURCE:
            errors.append(f"$.articles: 같은 매체 '{source}' 기사가 {count}건 — 하루 최대 {MAX_PER_SOURCE}건")


def validate_archive(errors):
    """data/archive/index.json 및 지난 호 JSON 형식을 검증한다(지난 호 링크는 재검사하지 않음)."""
    if not os.path.isdir(ARCHIVE_DIR):
        return
    if not os.path.isfile(ARCHIVE_INDEX_PATH):
        errors.append("data/archive/index.json: 파일이 없습니다")
        return
    try:
        with open(ARCHIVE_INDEX_PATH, "r", encoding="utf-8-sig") as handle:
            idx = json.load(handle)
    except Exception as exc:
        errors.append(f"data/archive/index.json: JSON 파싱 실패 ({exc})")
        return

    if not isinstance(idx, dict) or not isinstance(idx.get("issues"), list):
        errors.append("data/archive/index.json: 'issues' 배열이 필요합니다")
        return

    seen_dates = set()
    req_art_fields = ("id", "category", "importance_score", "published_date", "source_name", "source_url", "original_title", "korean_title", "summary", "pm_insights", "tags")
    for pos, entry in enumerate(idx["issues"]):
        if not isinstance(entry, dict):
            errors.append(f"data/archive/index.json: issues[{pos}] 가 객체가 아님")
            continue
        day = entry.get("date")
        if not isinstance(day, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", day):
            errors.append(f"data/archive/index.json: issues[{pos}].date 형식 오류 ({day!r})")
            continue
        if day in seen_dates:
            errors.append(f"data/archive/index.json: 날짜 중복 ({day})")
            continue
        seen_dates.add(day)

        fpath = os.path.join(ARCHIVE_DIR, f"{day}.json")
        if not os.path.isfile(fpath):
            errors.append(f"data/archive/{day}.json: index.json 에 있으나 파일이 없음")
            continue
        try:
            with open(fpath, "r", encoding="utf-8-sig") as handle:
                doc = json.load(handle)
        except Exception as exc:
            errors.append(f"data/archive/{day}.json: JSON 파싱 실패 ({exc})")
            continue

        if not isinstance(doc, dict):
            errors.append(f"data/archive/{day}.json: 루트가 객체가 아님")
            continue
        upd = doc.get("updated_at")
        if not isinstance(upd, str) or not upd.startswith(day):
            errors.append(f"data/archive/{day}.json: updated_at({upd!r}) 이 파일 날짜({day})와 불일치")
        if not isinstance(doc.get("executive_summary"), str) or not doc["executive_summary"].strip():
            errors.append(f"data/archive/{day}.json: executive_summary 누락")
        arts = doc.get("articles")
        if not isinstance(arts, list) or len(arts) == 0:
            errors.append(f"data/archive/{day}.json: articles 배열이 비어 있음")
            continue
        if entry.get("article_count") != len(arts):
            errors.append(f"data/archive/index.json: {day} article_count({entry.get('article_count')}) != 실제({len(arts)})")
        for aidx, art in enumerate(arts):
            if not isinstance(art, dict):
                errors.append(f"data/archive/{day}.json: articles[{aidx}] 가 객체가 아님")
                continue
            for rk in req_art_fields:
                if rk not in art:
                    errors.append(f"data/archive/{day}.json: articles[{aidx}].{rk} 누락")
            surl = art.get("source_url")
            if isinstance(surl, str) and not re.match(r"^https?://", surl):
                errors.append(f"data/archive/{day}.json: articles[{aidx}].source_url 형식 오류")


def is_search_redirect(url):
    return "grounding-api-redirect" in url or "vertexaisearch.cloud.google.com" in url


def load_url_cache():
    if not os.path.isfile(CACHE_PATH):
        return {}
    try:
        with open(CACHE_PATH, "r", encoding="utf-8") as handle:
            data = json.load(handle)
        entries = data.get("entries", {}) if isinstance(data, dict) else {}
        return entries if isinstance(entries, dict) else {}
    except Exception:
        return {}


def save_url_cache(entries):
    now = time.time()
    pruned = {}
    for u, entry in entries.items():
        if not isinstance(entry, dict):
            continue
        st = entry.get("status")
        ts = entry.get("checked_at")
        if not isinstance(st, int) or not isinstance(ts, (int, float)):
            continue
        age = now - float(ts)
        if 200 <= st < 400 and age < OK_TTL_SECONDS:
            pruned[u] = entry
        elif st in (403, 429) and age < COOLDOWN_TTL_SECONDS:
            pruned[u] = entry
    os.makedirs(os.path.dirname(CACHE_PATH), exist_ok=True)
    with open(CACHE_PATH, "w", encoding="utf-8", newline="\n") as handle:
        json.dump({"version": 1, "entries": pruned}, handle, ensure_ascii=False, indent=2)
        handle.write("\n")


def load_prev_news_urls():
    """HEAD 커밋의 data/news.json 에 있던 source_url 집합(신규·변경 URL 감지용)."""
    try:
        res = subprocess.run(
            ["git", "show", "HEAD:data/news.json"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if res.returncode != 0:
            return set()
        doc = json.loads(res.stdout)
        return {
            art["source_url"]
            for art in doc.get("articles", [])
            if isinstance(art, dict) and isinstance(art.get("source_url"), str)
        }
    except Exception:
        return set()


def probe_url(url):
    """실제 요청을 보내 (판정, 최종 URL, 상세, HTTP코드) 를 돌려준다. 판정: ok | broken | unverified.

    리다이렉트는 따라가며, 최종 URL 은 마지막으로 도착한 주소다.
    HEAD 를 거부하는 사이트가 많아 GET 으로 확인한다.
    """
    request = urllib.request.Request(url, headers=LINK_HEADERS, method="GET")
    try:
        with urllib.request.urlopen(request, timeout=LINK_TIMEOUT) as response:
            return "ok", response.geturl(), f"HTTP {response.status}", int(response.status)
    except urllib.error.HTTPError as exc:
        final_url = exc.geturl() or url
        if exc.code in BROKEN_STATUS:
            return "broken", final_url, f"HTTP {exc.code}", int(exc.code)
        return "unverified", final_url, f"HTTP {exc.code}", int(exc.code)
    except urllib.error.URLError as exc:
        if isinstance(exc.reason, (socket.timeout, TimeoutError)):
            return "unverified", url, "timeout", None
        if isinstance(exc.reason, socket.gaierror):
            return "broken", url, "domain not found", None
        if isinstance(exc.reason, ssl.SSLError):
            # 이 PC의 인증서 저장소 문제일 수 있어 링크 자체가 깨졌다고 보지 않는다.
            return "unverified", url, f"SSL check failed: {exc.reason.__class__.__name__}", None
        return "broken", url, f"connection failed: {exc.reason}", None
    except (socket.timeout, TimeoutError):
        return "unverified", url, "timeout", None
    except Exception as exc:  # noqa: BLE001 - 어떤 오류든 결과에 남긴다
        return "broken", url, f"error: {exc}", None


def check_links(news, errors, warnings, no_cache=False):
    """source_url 을 중복 없이 1회씩 검사하고 검색 리다이렉트를 최종 URL 로 바꾼다. 바뀐 기사 수를 돌려준다.

    - 데일리 브리프 source_url 은 예외 대상이므로 2xx/3xx 는 매번 실제 요청한다(7일 캐시로 생략 안 함).
    - 기존과 같은 URL 의 403/429 봇 차단만 24시간 쿨다운(--no-cache 또는 신규·변경 URL 제외).
    - 실패(404/410/5xx/연결 오류)는 캐시하지 않는다.
    """
    articles = news.get("articles")
    if not isinstance(articles, list):
        return 0
    targets = [
        (index, article)
        for index, article in enumerate(articles)
        if isinstance(article, dict) and isinstance(article.get("source_url"), str)
    ]
    unique_urls = list(dict.fromkeys(article["source_url"] for _, article in targets))
    cache = load_url_cache()
    cache_lock = threading.Lock()
    prev_urls = load_prev_news_urls()
    stats = {"live": 0, "cooldown_403": 0}

    def check_one(url):
        is_new = bool(prev_urls) and (url not in prev_urls)
        if not no_cache and not is_new and not is_search_redirect(url):
            with cache_lock:
                entry = cache.get(url)
            if isinstance(entry, dict):
                st = entry.get("status")
                ts = entry.get("checked_at")
                if st in (403, 429) and isinstance(ts, (int, float)) and 0 <= (time.time() - float(ts)) < COOLDOWN_TTL_SECONDS:
                    with cache_lock:
                        stats["cooldown_403"] += 1
                    return "unverified", entry.get("final_url") or url, f"HTTP {st} (24h cooldown)"

        status, final_url, detail, code = probe_url(url)
        with cache_lock:
            stats["live"] += 1
            if isinstance(code, int) and (200 <= code < 400 or code in (403, 429)):
                cache[url] = {
                    "status": code,
                    "final_url": final_url or url,
                    "checked_at": round(time.time(), 1),
                }
            else:
                cache.pop(url, None)
        return status, final_url, detail

    with ThreadPoolExecutor(max_workers=LINK_WORKERS) as pool:
        unique_results = dict(zip(unique_urls, pool.map(check_one, unique_urls)))
    save_url_cache(cache)
    print(
        f"[INFO] 원문 링크 검사 완료: 고유 {len(unique_urls)}건 "
        f"(실제 요청 {stats['live']}건, 403/429 쿨다운 {stats['cooldown_403']}건, 기사 {len(targets)}건)"
    )

    rewritten = 0
    for index, article in targets:
        url = article["source_url"]
        status, final_url, detail = unique_results[url]
        label = f"$.articles[{index}].source_url ({article.get('id', '?')})"
        if is_search_redirect(url):
            if status == "broken" or is_search_redirect(final_url):
                errors.append(f"{label}: 검색 리다이렉트 주소를 원문 URL 로 풀지 못함 ({detail})")
                continue
            article["source_url"] = final_url
            rewritten += 1
            print(f"[FIX] {label}: 리다이렉트 → {final_url}")
            url = final_url
        if status == "broken":
            errors.append(f"{label}: 열리지 않음 ({detail}) {url}")
        elif status == "unverified":
            warnings.append(f"{label}: 확인 불가 ({detail}, 봇 차단일 수 있음) {url}")
    return rewritten


def save_news(news):
    with open(NEWS_PATH, "w", encoding="utf-8", newline="\n") as handle:
        json.dump(news, handle, ensure_ascii=False, indent=2)
        handle.write("\n")


def load_json(path, label):
    if not os.path.isfile(path):
        print(f"[ERROR] {label} 파일이 없습니다: {path}")
        sys.exit(2)
    try:
        with open(path, "r", encoding="utf-8-sig") as handle:
            return json.load(handle)
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        print(f"[ERROR] {label} 을(를) JSON 으로 읽을 수 없습니다: {exc}")
        sys.exit(1 if label == "news.json" else 2)


def git(*args, check=True):
    result = subprocess.run(
        ["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace"
    )
    if check and result.returncode != 0:
        print(f"[ERROR] git {' '.join(args)} 실패 (exit {result.returncode})")
        print((result.stderr or result.stdout).strip())
        sys.exit(3)
    return result


def deploy():
    if shutil.which("git") is None:
        print("[ERROR] git 이 설치되어 있지 않거나 PATH 에 없습니다.")
        sys.exit(2)
    if git("rev-parse", "--is-inside-work-tree", check=False).returncode != 0:
        print("[ERROR] 이 폴더는 git 저장소가 아닙니다. 먼저 `git init -b main` 과 원격 설정을 하세요.")
        sys.exit(2)
    if git("remote", "get-url", "origin", check=False).returncode != 0:
        print("[ERROR] 원격 'origin' 이 없습니다. `git remote add origin <GitHub 저장소 URL>` 을 실행하세요.")
        sys.exit(2)

    sync_script = os.path.join(ROOT, "scripts", "sync_archive_and_feeds.py")
    if os.path.isfile(sync_script):
        res = subprocess.run(
            [sys.executable, sync_script, "--sync-today"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if res.returncode != 0:
            print(f"[ERROR] 아카이브·피드 갱신 실패:\n{(res.stderr or res.stdout).strip()}")
            sys.exit(2)
        if res.stdout.strip():
            print(res.stdout.strip())

    sw_path = os.path.join(ROOT, "sw.js")
    if os.path.isfile(sw_path):
        build_stamp = datetime.now().strftime("%Y%m%d-%H%M")
        with open(sw_path, "r", encoding="utf-8") as handle:
            sw_txt = handle.read()
        sw_txt = re.sub(r"(const BUILD = ')[^']*(';)", rf"\g<1>{build_stamp}\2", sw_txt)
        with open(sw_path, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(sw_txt)

    smoke_script = os.path.join(ROOT, "scripts", "smoke.py")
    if os.path.isfile(smoke_script) and "--no-smoke" not in sys.argv[1:]:
        smoke_res = subprocess.run(
            [sys.executable, smoke_script],
            cwd=ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if smoke_res.stdout.strip():
            print(smoke_res.stdout.strip())
        if smoke_res.returncode != 0:
            if smoke_res.stderr.strip():
                print(smoke_res.stderr.strip())
            print("[ERROR] 스모크 테스트 실패 — 배포를 중단합니다.")
            sys.exit(1)

    git("add", ".")
    if git("diff", "--cached", "--quiet", check=False).returncode == 0:
        print("[INFO] 변경 사항이 없어 커밋을 건너뜁니다.")
    else:
        git("commit", "-m", COMMIT_MESSAGE)
        print(f"[OK] 커밋 완료: {COMMIT_MESSAGE}")
    git("push", "origin", "main")
    print("[OK] git push origin main 완료 — GitHub Pages 가 곧 갱신됩니다.")


def main():
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8")
        except (AttributeError, ValueError):
            pass

    check_only = "--check" in sys.argv[1:]
    skip_links = "--no-links" in sys.argv[1:]
    no_cache = "--no-cache" in sys.argv[1:]
    deploy_only = "--deploy-only" in sys.argv[1:]
    if deploy_only:
        deploy()
        return
    schema = load_json(SCHEMA_PATH, "schema.json")
    news = load_json(NEWS_PATH, "news.json")

    errors = []
    warnings = []
    if skip_links:
        print("[INFO] --no-links: 원문 링크 검사를 건너뜁니다.")
    else:
        if check_links(news, errors, warnings, no_cache=no_cache):
            save_news(news)
            print("[OK] 리다이렉트 주소를 원문 URL 로 바꿔 news.json 에 저장했습니다.")
    validate(news, schema, "$", errors)
    extra_checks(news, schema, errors)
    validate_archive(errors)

    for message in warnings:
        print(f"[WARN] {message}")
    if errors:
        print(f"FAIL: 검증 오류 {len(errors)}건 — 배포하지 않습니다.")
        for message in errors:
            print(f"  - {message}")
        sys.exit(1)

    print(f"PASS: 기사 {len(news['articles'])}개, updated_at={news['updated_at']}")
    if check_only:
        return
    deploy()


if __name__ == "__main__":
    main()
