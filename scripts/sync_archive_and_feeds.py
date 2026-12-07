#!/usr/bin/env python3
"""데일리 브리프 아카이브 동기화 및 sitemap.xml / rss.xml 생성기 (표준 라이브러리 전용).

사용법:
    python scripts/sync_archive_and_feeds.py --backfill     # git 이력에서 날짜별 마지막 판 복원 + index/sitemap/rss 생성
    python scripts/sync_archive_and_feeds.py --sync-today   # 오늘 news.json 아카이브(없을 때만) + index/sitemap/rss 갱신
    python scripts/sync_archive_and_feeds.py --feeds-only   # index/sitemap/rss 만 재생성

원칙:
- 이미 존재하는 지난 호 파일(data/archive/YYYY-MM-DD.json)은 절대 덮어쓰지 않는다.
- 없는 날짜는 지어내지 않는다.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import format_datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NEWS_PATH = ROOT / "data" / "news.json"
ARCHIVE_DIR = ROOT / "data" / "archive"
ARCHIVE_INDEX_PATH = ARCHIVE_DIR / "index.json"
SITEMAP_PATH = ROOT / "sitemap.xml"
RSS_PATH = ROOT / "rss.xml"

SITE_URL = "https://crimsontiger84.github.io/daily-brief/"
KST = timezone(timedelta(hours=9))
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
RSS_LIMIT = 30

for stream in (sys.stdout, sys.stderr):
    try:
        stream.reconfigure(encoding="utf-8")
    except (AttributeError, ValueError):
        pass


def parse_iso_dt(raw: str) -> datetime:
    text = (raw or "").strip()
    if not text:
        return datetime.now(KST)
    try:
        if "T" in text:
            dt = datetime.fromisoformat(text.replace("Z", "+00:00"))
            return dt.astimezone(KST) if dt.tzinfo else dt.replace(tzinfo=KST)
        return datetime.fromisoformat(text[:10]).replace(hour=7, minute=30, tzinfo=KST)
    except ValueError:
        return datetime.now(KST)


def extract_issue_date(doc: dict) -> str:
    upd = str(doc.get("updated_at") or "").strip()
    if len(upd) >= 10 and DATE_RE.match(upd[:10]):
        return upd[:10]
    return ""


def write_json_if_missing(path: Path, doc: dict) -> bool:
    """지난 호 파일이 없을 때만 저장한다(기존 파일 덮어쓰기 금지)."""
    if path.exists():
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return True


def backfill_from_git() -> list[str]:
    """git 이력의 data/news.json 에서 날짜별 마지막 판을 꺼내 data/archive/YYYY-MM-DD.json 으로 복원."""
    res = subprocess.run(
        ["git", "log", "--format=%H", "--", "data/news.json"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if res.returncode != 0:
        return []

    seen_dates: set[str] = set()
    created: list[str] = []
    # git log 는 최신 커밋부터 내려오므로 날짜별 첫 매치가 그날의 마지막 판이다.
    for commit_hash in [line.strip() for line in res.stdout.splitlines() if line.strip()]:
        show = subprocess.run(
            ["git", "show", f"{commit_hash}:data/news.json"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
        )
        if show.returncode != 0:
            continue
        try:
            doc = json.loads(show.stdout.lstrip("\ufeff"))
        except json.JSONDecodeError:
            continue
        if not isinstance(doc, dict) or not isinstance(doc.get("articles"), list) or not doc["articles"]:
            continue
        day = extract_issue_date(doc)
        if not day or day in seen_dates:
            continue
        seen_dates.add(day)
        dest = ARCHIVE_DIR / f"{day}.json"
        if write_json_if_missing(dest, doc):
            created.append(day)
    return sorted(created)


def sync_today() -> str | None:
    """현재 data/news.json 의 날짜가 아카이브에 없으면 추가한다(덮어쓰기 금지)."""
    if not NEWS_PATH.is_file():
        return None
    doc = json.loads(NEWS_PATH.read_text(encoding="utf-8-sig"))
    day = extract_issue_date(doc)
    if not day:
        return None
    dest = ARCHIVE_DIR / f"{day}.json"
    if write_json_if_missing(dest, doc):
        return day
    return None


def load_all_archives() -> list[tuple[str, dict]]:
    if not ARCHIVE_DIR.is_dir():
        return []
    out: list[tuple[str, dict]] = []
    for f in sorted(ARCHIVE_DIR.glob("????-??-??.json"), reverse=True):
        if not DATE_RE.match(f.stem):
            continue
        try:
            doc = json.loads(f.read_text(encoding="utf-8-sig"))
        except Exception:
            continue
        if isinstance(doc, dict) and isinstance(doc.get("articles"), list):
            out.append((f.stem, doc))
    return out


def rebuild_archive_index(archives: list[tuple[str, dict]]) -> dict:
    issues = []
    for day, doc in archives:
        arts = doc.get("articles", [])
        top = max(arts, key=lambda a: (int(a.get("importance_score") or 0), str(a.get("published_date") or "")), default={})
        issues.append(
            {
                "date": day,
                "updated_at": doc.get("updated_at", ""),
                "article_count": len(arts),
                "top_title": top.get("korean_title") or top.get("original_title") or "",
                "top_title_en": top.get("english_title") or top.get("original_title") or "",
            }
        )
    latest_upd = archives[0][1].get("updated_at", "") if archives else datetime.now(KST).isoformat(timespec="seconds")
    payload = {
        "updated_at": latest_upd,
        "total_issues": len(issues),
        "issues": issues,
    }
    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)
    ARCHIVE_INDEX_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return payload


def generate_sitemap(archives: list[tuple[str, dict]]) -> int:
    ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
    ET.register_namespace("", ns)
    urlset = ET.Element(f"{{{ns}}}urlset")

    latest_day = archives[0][0] if archives else datetime.now(KST).strftime("%Y-%m-%d")
    if NEWS_PATH.is_file():
        try:
            today_doc = json.loads(NEWS_PATH.read_text(encoding="utf-8-sig"))
            d = extract_issue_date(today_doc)
            if d:
                latest_day = d
        except Exception:
            pass

    def add_url(loc: str, lastmod: str, changefreq: str, priority: str) -> None:
        u = ET.SubElement(urlset, f"{{{ns}}}url")
        ET.SubElement(u, f"{{{ns}}}loc").text = loc
        ET.SubElement(u, f"{{{ns}}}lastmod").text = lastmod
        ET.SubElement(u, f"{{{ns}}}changefreq").text = changefreq
        ET.SubElement(u, f"{{{ns}}}priority").text = priority

    add_url(SITE_URL, latest_day, "daily", "1.0")
    count = 1
    for day, _doc in archives:
        if day == latest_day:
            continue
        add_url(f"{SITE_URL}?date={day}", day, "never", "0.6")
        count += 1

    ET.indent(urlset, space="  ")
    xml_bytes = ET.tostring(urlset, encoding="utf-8", xml_declaration=True)
    SITEMAP_PATH.write_bytes(xml_bytes + b"\n")
    return count


def generate_rss(archives: list[tuple[str, dict]]) -> int:
    atom_ns = "http://www.w3.org/2005/Atom"
    ET.register_namespace("atom", atom_ns)
    rss = ET.Element("rss", {"version": "2.0"})
    channel = ET.SubElement(rss, "channel")

    ET.SubElement(channel, "title").text = "데일리 브리프 — 모닝 에디션"
    ET.SubElement(channel, "link").text = SITE_URL
    ET.SubElement(channel, "description").text = "골프·스포츠 테크, AI 에이전트, 한·미 거시경제, 과학·연구 매일 아침 편집부 브리핑"
    ET.SubElement(channel, "language").text = "ko"

    atom_link = ET.SubElement(channel, f"{{{atom_ns}}}link")
    atom_link.set("href", f"{SITE_URL}rss.xml")
    atom_link.set("rel", "self")
    atom_link.set("type", "application/rss+xml")

    latest_day = ""
    sources: list[tuple[str, dict, bool]] = []
    if NEWS_PATH.is_file():
        try:
            today_doc = json.loads(NEWS_PATH.read_text(encoding="utf-8-sig"))
            latest_day = extract_issue_date(today_doc)
            if latest_day:
                sources.append((latest_day, today_doc, True))
        except Exception:
            pass
    for day, doc in archives:
        if day != latest_day:
            sources.append((day, doc, False))

    latest_dt = parse_iso_dt(sources[0][1].get("updated_at", "")) if sources else datetime.now(KST)
    ET.SubElement(channel, "lastBuildDate").text = format_datetime(latest_dt)

    seen_keys: set[str] = set()
    items_collected: list[tuple[str, int, datetime, dict, bool]] = []
    for day, doc, is_today in sources:
        issue_dt = parse_iso_dt(doc.get("updated_at", day))
        for art in doc.get("articles", []):
            if not isinstance(art, dict):
                continue
            aid = str(art.get("id") or "").strip()
            surl = str(art.get("source_url") or "").strip()
            dedup_key = aid or surl
            if not dedup_key or dedup_key in seen_keys:
                continue
            seen_keys.add(dedup_key)
            items_collected.append((day, int(art.get("importance_score") or 0), issue_dt, art, is_today))
        if len(items_collected) >= RSS_LIMIT * 2:
            break

    items_collected.sort(key=lambda x: (x[0], x[1]), reverse=True)
    selected = items_collected[:RSS_LIMIT]

    for day, _score, issue_dt, art, is_today in selected:
        item = ET.SubElement(channel, "item")
        title = art.get("korean_title") or art.get("original_title") or "(제목 없음)"
        ET.SubElement(item, "title").text = title
        item_link = SITE_URL if is_today else f"{SITE_URL}?date={day}"
        ET.SubElement(item, "link").text = item_link
        guid = ET.SubElement(item, "guid", {"isPermaLink": "false"})
        guid.text = f"daily-brief:{art.get('id') or day}"
        ET.SubElement(item, "pubDate").text = format_datetime(issue_dt)
        if art.get("category"):
            ET.SubElement(item, "category").text = str(art["category"])
        desc_parts = [str(art.get("summary") or "").strip()]
        if art.get("pm_insights"):
            desc_parts.append(f"PM 시사점: {str(art['pm_insights']).strip()}")
        if art.get("source_name"):
            desc_parts.append(f"출처: {art['source_name']} ({art.get('published_date', day)})")
        ET.SubElement(item, "description").text = " ".join(p for p in desc_parts if p)

    ET.indent(rss, space="  ")
    xml_bytes = ET.tostring(rss, encoding="utf-8", xml_declaration=True)
    RSS_PATH.write_bytes(xml_bytes + b"\n")
    return len(selected)


def main() -> int:
    args = sys.argv[1:]
    if "--backfill" in args:
        added = backfill_from_git()
        today_added = sync_today()
        if today_added and today_added not in added:
            added.append(today_added)
        print(f"[ARCHIVE] 복원/추가 {len(added)}건")
    elif "--feeds-only" not in args:
        today_added = sync_today()
        if today_added:
            print(f"[ARCHIVE] 오늘 호 저장: data/archive/{today_added}.json")

    archives = load_all_archives()
    idx = rebuild_archive_index(archives)
    sm_count = generate_sitemap(archives)
    rss_count = generate_rss(archives)
    print(f"[FEEDS] archive={idx['total_issues']}일, sitemap={sm_count} URLs, rss={rss_count} items")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
