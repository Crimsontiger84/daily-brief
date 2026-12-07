/**
 * 데일리 브리프 — 서울 에디토리얼 (Seoul Literary Editorial) 운영 app.js (REV-016)
 * SPEC.md 3장, 5.3(언어 토글), 5.4·5.7(스크랩 보관함), 5.5(고정 요소 금지·캐시 무시), 5.6(4대 카테고리) 준수
 * 바닐라 JS, 상대 경로 fetch('./data/news.json?t=...'), 모든 텍스트 textContent 바인딩, 기존 localStorage 키 유지.
 */
(function () {
  'use strict';

  const DATA_PATH = './data/news.json';
  const ARCHIVE_INDEX_PATH = './data/archive/index.json';
  const ARCHIVE_DIR_PATH = './data/archive';

  const STORAGE_KEYS = {
    THEME: 'daily_brief_theme',
    CATEGORY: 'daily_brief_category',
    SORT: 'daily_brief_sort',
    LANG: 'daily_brief_lang',
    SCRAPS: 'daily_brief_scraps'
  };

  const UI_TEXT = {
    ko: {
      docTitle: '데일리 브리프 — 모닝 에디션',
      headerBadge: 'MORNING EDITION · 모닝 브리핑',
      headerTitle: '데일리 브리프',
      headerSubtitle: '골프·스포츠 테크, AI 에이전트, 한·미 거시경제, 과학·연구 핵심 동향과 프로덕트 시사점',
      bylineDesk: '프로덕트 전략 편집부',
      bylineNote: '매일 아침 5분, 핵심 원문 큐레이션',
      todayLabel: '오늘',
      lastUpdatedPrefix: '마지막 갱신: ',
      headerScrapBtnLabel: '내 스크랩',
      headerScrapBtnAria: '스크랩 보관함 열기',
      langToggleAria: '언어 전환 (한국어 / English)',
      langKoLabel: '한국어',
      langEnLabel: 'English',
      themeToggleAria: '다크 모드 전환',
      lightMode: '라이트 모드',
      darkMode: '다크 모드',
      overviewAria: '편집부 노트 및 오늘의 호수 요약',
      execSummaryHeading: '편집부 노트',
      execSummaryBadge: '4대 분야 종합',
      metricTitleGolf: '● 골프·스포츠 · Golf',
      metricTitleAi: '◆ AI 에이전트 · AI',
      metricTitleMacro: '■ 한·미 거시경제 · Macro',
      metricTitleSci: '▲ 과학·연구 · Science',
      metricsHeading: '오늘의 호수 목차',
      statTotalLabel: '수록 기사',
      statAvgLabel: '평균 중요도',
      filterBarAria: '기사 필터 및 검색',
      categoryTabsAria: '카테고리 필터',
      tabAll: '전체',
      sortLabel: '정렬',
      sortSelectAria: '기사 정렬 기준',
      sortImportance: '중요도순',
      sortLatest: '최신순',
      searchPlaceholder: '제목, 요약, 태그 검색... (/ 키)',
      searchAria: '제목, 요약, 태그 검색',
      searchClearAria: '검색어 지우기',
      inlineResetBtn: '필터 전체 초기화 ↺',
      loadingAria: '기사 불러오는 중',
      errorHeading: '브리핑 데이터를 불러오지 못했습니다',
      errorDefaultMsg: '데이터 파일(./data/news.json)을 읽는 중 문제가 발생했습니다. 서버 실행 상태를 확인해 주세요.',
      retryBtn: '다시 시도',
      emptyFilterHeading: '선택한 조건에 일치하는 기사가 없습니다',
      emptyFilterDesc: '다른 카테고리를 선택하거나 검색어를 초기화해 보세요.',
      emptyFilterBtn: '필터 초기화',
      topStorySectionAria: '오늘의 커버 스토리',
      topStoryHeading: 'COVER STORY · 오늘의 대표 기사',
      topStoryBadge: '편집부 최우선 주목',
      gridSectionAria: '전체 브리핑 기사 목록',
      gridHeadingDefault: '이번 호 주요 기사',
      footerDisclaimerTitle: '출처 고지: 요약은 AI 생성, 원문 확인 필요',
      footerDisclaimerBody:
        '본 브리핑의 요약과 PM 시사점은 빠른 파악을 돕기 위해 AI로 작성되었습니다. 의사결정 시 반드시 각 기사의 원문 링크를 통해 정확한 사실과 수치를 확인하시기 바랍니다.',
      footerUpdatedPrefix: '생성 시각: ',
      footerSisterLink: '자매 웹진: 페어웨이 2026 (골프 월간·TGL) ↗',
      backToTop: '↑ 맨 위로 이동',
      archiveBarAria: '지난 호 아카이브',
      archiveBarLabel: '호수 아카이브',
      archivePrevBtn: '‹ 이전',
      archiveNextBtn: '다음 ›',
      archivePrevAria: '이전 호 보기',
      archiveNextAria: '다음 호 보기',
      archiveSelectAria: '호수 날짜 선택',
      archivePastPill: '지난 호',
      archiveIssueLabel: '지난 호',
      archiveReturnToday: '오늘 브리핑 보기 →',
      archiveTodaySuffix: '오늘',
      pmHeadingHero: '편집부 PM 시사점',
      pmHeadingCard: 'PM 시사점',
      readOriginal: '원문 보기 ↗',
      coverGraphicCaption: '섹션 그래픽 · Editorial Desk',
      scrapBtnLabel: '스크랩',
      scrappedBtnLabel: '스크랩됨',
      unscrapBtnLabel: '스크랩 해제',
      scrapBtnAriaSave: '기사 스크랩',
      scrapBtnAriaRemove: '스크랩 해제',
      scrappedTimePrefix: '스크랩: ',
      scrapViewAria: '스크랩 보관함',
      backToBriefingLabel: '오늘의 브리핑으로 돌아가기',
      scrapExportLabel: '내보내기',
      scrapExportAria: '스크랩 JSON 파일 내보내기',
      scrapImportLabel: '가져오기',
      scrapImportAria: '스크랩 JSON 파일 가져오기',
      scrapViewBadge: 'PERSONAL ARCHIVE · 개인 스크랩',
      scrapViewHeading: '스크랩 보관함',
      scrapViewSubtitle:
        '저장한 기사를 스크랩 날짜별로 최신순으로 모아 보며, JSON 백업 파일로 내보내거나 중복 없이 가져올 수 있습니다.',
      scrapFilterBarAria: '스크랩 보관함 필터 및 검색',
      scrapCategoryTabsAria: '보관함 카테고리 필터',
      scrapSearchPlaceholder: '보관함 내 제목, 요약, 태그 검색... (/ 키)',
      scrapSearchAria: '보관함 내 제목, 요약, 태그 검색',
      scrapSearchClearAria: '보관함 검색어 지우기',
      scrapInlineResetBtn: '보관함 필터 초기화 ↺',
      emptyScrapHeading: '아직 스크랩한 기사가 없습니다',
      emptyScrapDesc:
        '오늘의 브리핑에서 각 기사의 스크랩 버튼을 눌러 보관함에 저장하거나, 백업 JSON 파일을 가져와 보세요.',
      emptyScrapBtn: '오늘의 브리핑으로 돌아가기',
      emptyScrapFilterHeading: '보관함에서 조건에 일치하는 기사가 없습니다',
      emptyScrapFilterDesc: '다른 카테고리를 선택하거나 보관함 검색어를 초기화해 보세요.',
      emptyScrapFilterBtn: '보관함 필터 초기화',
      savedDatePrefix: '스크랩 날짜 · '
    },
    en: {
      docTitle: 'The Daily Brief — Morning Edition',
      headerBadge: 'MORNING EDITION · EDITORIAL BRIEF',
      headerTitle: 'The Daily Brief',
      headerSubtitle: 'Key stories and product notes in golf tech, AI agents, the US-Korea economy, and science',
      bylineDesk: 'Product Strategy Desk',
      bylineNote: 'Curated original reporting in 5 minutes',
      todayLabel: 'Today',
      lastUpdatedPrefix: 'Updated: ',
      headerScrapBtnLabel: 'My Scraps',
      headerScrapBtnAria: 'Open Scrap Library',
      langToggleAria: 'Switch language (Korean / English)',
      langKoLabel: 'Korean',
      langEnLabel: 'English',
      themeToggleAria: 'Switch color theme',
      lightMode: 'Light mode',
      darkMode: 'Dark mode',
      overviewAria: "Editor's note and issue index",
      execSummaryHeading: "Editor's Note",
      execSummaryBadge: '4 Sections Overview',
      metricTitleGolf: '● Golf & Sports',
      metricTitleAi: '◆ AI Agents',
      metricTitleMacro: '■ US-KR Macro',
      metricTitleSci: '▲ Science',
      metricsHeading: 'In This Issue',
      statTotalLabel: 'Stories',
      statAvgLabel: 'Avg. Score',
      filterBarAria: 'Filter and search articles',
      categoryTabsAria: 'Category filter',
      tabAll: 'All',
      sortLabel: 'Sort',
      sortSelectAria: 'Sort articles by',
      sortImportance: 'Most Important',
      sortLatest: 'Newest First',
      searchPlaceholder: 'Search title, summary, tags... (Press /)',
      searchAria: 'Search title, summary, and tags',
      searchClearAria: 'Clear search',
      inlineResetBtn: 'Reset filters ↺',
      loadingAria: 'Loading articles',
      errorHeading: 'Could not load the news briefing',
      errorDefaultMsg: 'Could not read ./data/news.json. Please check if the server is running.',
      retryBtn: 'Try again',
      emptyFilterHeading: 'No articles match your filter',
      emptyFilterDesc: 'Try choosing another category or clearing your search.',
      emptyFilterBtn: 'Reset filters',
      topStorySectionAria: 'Cover story',
      topStoryHeading: 'COVER STORY · Lead Report',
      topStoryBadge: "Editor's Top Pick",
      gridSectionAria: 'Briefing article list',
      gridHeadingDefault: 'Featured & Briefings',
      footerDisclaimerTitle: 'Note: Summaries are written by AI. Please check the original articles.',
      footerDisclaimerBody:
        'The summaries and PM insights on this page are generated by AI to help you read quickly. Before making business decisions, please open the original source links to check all facts and numbers.',
      footerUpdatedPrefix: 'Created at: ',
      footerSisterLink: 'Sister Webzine: Fairway 2026 (Monthly Golf & TGL) ↗',
      backToTop: '↑ Back to top',
      archiveBarAria: 'Past issue archive',
      archiveBarLabel: 'Issue Archive',
      archivePrevBtn: '‹ Prev',
      archiveNextBtn: 'Next ›',
      archivePrevAria: 'View previous issue',
      archiveNextAria: 'View next issue',
      archiveSelectAria: 'Select briefing issue date',
      archivePastPill: 'PAST ISSUE',
      archiveIssueLabel: 'Past Issue',
      archiveReturnToday: "Back to Today's Briefing →",
      archiveTodaySuffix: 'Today',
      pmHeadingHero: 'Editorial PM Note',
      pmHeadingCard: 'PM Note',
      readOriginal: 'Read original ↗',
      coverGraphicCaption: 'Section Artwork · Editorial Desk',
      scrapBtnLabel: 'Scrap',
      scrappedBtnLabel: 'Saved',
      unscrapBtnLabel: 'Unscrap',
      scrapBtnAriaSave: 'Save article to scrap',
      scrapBtnAriaRemove: 'Remove article from scrap',
      scrappedTimePrefix: 'Saved: ',
      scrapViewAria: 'Scrap Library',
      backToBriefingLabel: "Back to Today's Briefing",
      scrapExportLabel: 'Export',
      scrapExportAria: 'Export scraps as JSON file',
      scrapImportLabel: 'Import',
      scrapImportAria: 'Import scraps from JSON file',
      scrapViewBadge: 'PERSONAL ARCHIVE',
      scrapViewHeading: 'Scrap Library',
      scrapViewSubtitle:
        'Browse your saved articles grouped by saved date (newest first), or export and import JSON backups without duplicates.',
      scrapFilterBarAria: 'Filter and search saved articles',
      scrapCategoryTabsAria: 'Scrap library category filter',
      scrapSearchPlaceholder: 'Search saved articles... (Press /)',
      scrapSearchAria: 'Search saved articles by title, summary, and tags',
      scrapSearchClearAria: 'Clear library search',
      scrapInlineResetBtn: 'Reset library filters ↺',
      emptyScrapHeading: 'No saved articles yet',
      emptyScrapDesc:
        "Click the Scrap button on any article in Today's Briefing to save it here, or import a backup JSON file.",
      emptyScrapBtn: "Back to Today's Briefing",
      emptyScrapFilterHeading: 'No saved articles match your filter',
      emptyScrapFilterDesc: 'Try choosing another category or clearing your search in the library.',
      emptyScrapFilterBtn: 'Reset library filters',
      savedDatePrefix: 'Saved Date · '
    }
  };

  const CATEGORY_META = {
    'Golf & Sports Tech': {
      key: 'golf',
      symbol: '●',
      label: 'Golf & Sports Tech',
      koLabel: '골프·스포츠',
      enLabel: 'Golf & Sports',
      tabKoText: '● 골프·스포츠',
      tabEnText: '● Golf & Sports',
      artSrc: './assets/art/art-golf.svg'
    },
    'AI Agents & LLM': {
      key: 'ai',
      symbol: '◆',
      label: 'AI Agents & LLM',
      koLabel: 'AI 에이전트',
      enLabel: 'AI Agents',
      tabKoText: '◆ AI 에이전트',
      tabEnText: '◆ AI Agents',
      artSrc: './assets/art/art-ai.svg'
    },
    'US-Korea Macro Economy': {
      key: 'macro',
      symbol: '■',
      label: 'US-Korea Macro Economy',
      koLabel: '한·미 거시경제',
      enLabel: 'US-KR Macro',
      tabKoText: '■ 한·미 거시경제',
      tabEnText: '■ US-KR Macro',
      artSrc: './assets/art/art-macro.svg'
    },
    'Science & Research': {
      key: 'sci',
      symbol: '▲',
      label: 'Science & Research',
      koLabel: '과학·연구',
      enLabel: 'Science',
      tabKoText: '▲ 과학·연구',
      tabEnText: '▲ Science',
      artSrc: './assets/art/art-sci.svg'
    }
  };

  const CATEGORY_BY_PREFIX = {
    golf: 'Golf & Sports Tech',
    ai: 'AI Agents & LLM',
    macro: 'US-Korea Macro Economy',
    sci: 'Science & Research'
  };

  const state = {
    view: 'briefing',
    articles: [],
    scraps: [],
    updatedAt: '',
    executiveSummary: '',
    executiveSummaryEn: '',
    category: 'all',
    sort: 'importance',
    search: '',
    scrapCategory: 'all',
    scrapSearch: '',
    darkMode: false,
    lang: 'ko',
    hasLoadedData: false,
    lastError: '',
    backupNotice: null,
    archiveIssues: [],
    latestDate: '',
    activeDate: ''
  };

  function t() {
    return state.lang === 'en' ? UI_TEXT.en : UI_TEXT.ko;
  }

  function setTextById(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function setAttrById(id, attr, value) {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, value);
  }

  function getStorage(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value !== null ? value : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function setStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // localStorage 접근 불가 시에도 정상 동작 보장 (SPEC.md 3.5 & 5.7)
    }
  }

  function inferCategoryFromId(idStr) {
    if (typeof idStr !== 'string') return '';
    const match =
      idStr.match(/^\d{4}-\d{2}-\d{2}-(golf|ai|macro|sci)-\d+/i) ||
      idStr.match(/(?:^|[-_])(golf|ai|macro|sci)(?:[-_]|$)/i);
    if (!match) return '';
    return CATEGORY_BY_PREFIX[match[1].toLowerCase()] || '';
  }

  function resolveArticleCategory(article) {
    if (!article || typeof article !== 'object') return '';
    const rawCat = typeof article.category === 'string' ? article.category.trim() : '';
    if (rawCat) return rawCat;
    return inferCategoryFromId(article.id);
  }

  function getCategoryMeta(categoryName) {
    const safeName = typeof categoryName === 'string' ? categoryName.trim() : '';
    if (safeName && Object.prototype.hasOwnProperty.call(CATEGORY_META, safeName)) {
      return CATEGORY_META[safeName];
    }
    const fallback = safeName || (state.lang === 'en' ? 'Other' : '기타');
    return {
      key: 'other',
      symbol: '•',
      label: fallback,
      koLabel: fallback,
      enLabel: fallback,
      tabKoText: `• ${fallback}`,
      tabEnText: `• ${fallback}`,
      artSrc: './assets/art/art-macro.svg'
    };
  }

  function formatCategoryBadgeText(meta) {
    if (state.lang === 'ko' && meta.koLabel && meta.koLabel !== meta.label) {
      return `${meta.symbol} ${meta.koLabel} · ${meta.label}`;
    }
    return `${meta.symbol} ${meta.label}`;
  }

  function pickArticleField(enValue, koValue) {
    if (state.lang === 'en') {
      const cleanEn = typeof enValue === 'string' ? enValue.trim() : '';
      if (cleanEn.length > 0) return cleanEn;
    }
    const cleanKo = typeof koValue === 'string' ? koValue.trim() : '';
    if (cleanKo.length > 0) return cleanKo;
    return typeof enValue === 'string' ? enValue.trim() : '';
  }

  function formatTodayDate(dateObj) {
    if (state.lang === 'en') {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${months[dateObj.getMonth()]} ${dateObj.getDate()}, ${dateObj.getFullYear()} (${days[dateObj.getDay()]})`;
    }
    const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    return `${dateObj.getFullYear()}년 ${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일 (${days[dateObj.getDay()]})`;
  }

  function formatTimestamp(isoString) {
    if (!isoString) return '-';
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return isoString;
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    const hh = String(parsed.getHours()).padStart(2, '0');
    const mm = String(parsed.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${hh}:${mm}`;
  }

  function getSavedDateKey(entry) {
    if (!entry || typeof entry !== 'object') return 'Unknown';
    const rawTs = String(entry.scrapped_at || entry.saved_at || entry.scrappedAt || entry.savedAt || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(rawTs)) return rawTs;
    if (rawTs) {
      const parsed = new Date(rawTs);
      if (!Number.isNaN(parsed.getTime())) {
        return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
      }
      const match = rawTs.match(/^(\d{4}-\d{2}-\d{2})/);
      if (match) return match[1];
    }
    if (typeof entry.published_date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(entry.published_date)) {
      return entry.published_date.slice(0, 10);
    }
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  function formatSavedDateGroupHeading(dateKey) {
    const match = String(dateKey || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return String(dateKey || '');
    const dateObj = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    if (Number.isNaN(dateObj.getTime())) return String(dateKey);
    if (state.lang === 'en') {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${months[dateObj.getMonth()]} ${Number(match[3])}, ${Number(match[1])} (${days[dateObj.getDay()]}) · ${dateKey}`;
    }
    const days = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    return `${Number(match[1])}년 ${Number(match[2])}월 ${Number(match[3])}일 (${days[dateObj.getDay()]}) · ${dateKey}`;
  }

  function normalizeScrapEntry(raw, indexFallback) {
    if (!raw || typeof raw !== 'object') return null;
    const base = raw.article && typeof raw.article === 'object' ? raw.article : raw;
    const id = String(base.id || raw.id || base.source_url || base.original_title || '').trim();
    if (!id) return null;

    const scrappedAt = String(
      raw.scrapped_at || raw.saved_at || raw.scrappedAt || raw.savedAt || base.scrapped_at || base.saved_at || new Date().toISOString()
    );
    const parsedMs = new Date(scrappedAt).getTime();
    const scrappedOrder =
      typeof raw.scrapped_order === 'number' && Number.isFinite(raw.scrapped_order)
        ? raw.scrapped_order
        : Number.isFinite(parsedMs)
        ? parsedMs
        : Date.now() - (indexFallback || 0);

    const cleanArticle = {
      id,
      category: resolveArticleCategory(base) || resolveArticleCategory(raw),
      importance_score: Number(base.importance_score) || 0,
      published_date: base.published_date || '',
      source_name: base.source_name || '',
      source_url: base.source_url || '#',
      original_title: base.original_title || '',
      korean_title: base.korean_title || '',
      summary: base.summary || '',
      pm_insights: base.pm_insights || '',
      english_title: base.english_title || '',
      summary_en: base.summary_en || '',
      pm_insights_en: base.pm_insights_en || '',
      tags: Array.isArray(base.tags) ? base.tags.slice() : []
    };

    return {
      ...cleanArticle,
      scrapped_at: scrappedAt,
      saved_at: scrappedAt,
      scrappedAt: scrappedAt,
      scrapped_order: scrappedOrder,
      article: { ...cleanArticle }
    };
  }

  function sortScrapsNewestFirst(list) {
    return list.sort((a, b) => {
      const dateDiff = getSavedDateKey(b).localeCompare(getSavedDateKey(a));
      if (dateDiff !== 0) return dateDiff;
      const orderDiff = (Number(b.scrapped_order) || 0) - (Number(a.scrapped_order) || 0);
      if (orderDiff !== 0) return orderDiff;
      return (new Date(b.scrapped_at || 0).getTime() || 0) - (new Date(a.scrapped_at || 0).getTime() || 0);
    });
  }

  function extractScrapArray(parsed) {
    if (Array.isArray(parsed)) return parsed;
    if (!parsed || typeof parsed !== 'object') return [];
    if (Array.isArray(parsed.scraps)) return parsed.scraps;
    if (Array.isArray(parsed.articles)) return parsed.articles;
    if (Array.isArray(parsed.items)) return parsed.items;
    return Object.values(parsed);
  }

  function initScraps() {
    const raw = getStorage(STORAGE_KEYS.SCRAPS, null);
    if (!raw) {
      state.scraps = [];
      return;
    }
    try {
      const list = extractScrapArray(JSON.parse(raw));
      const seen = new Set();
      const out = [];
      list.forEach((item, idx) => {
        const entry = normalizeScrapEntry(item, idx);
        if (entry && !seen.has(entry.id)) {
          seen.add(entry.id);
          out.push(entry);
        }
      });
      sortScrapsNewestFirst(out);
      state.scraps = out;
    } catch (_) {
      state.scraps = [];
    }
  }

  function saveScraps() {
    setStorage(STORAGE_KEYS.SCRAPS, JSON.stringify(state.scraps));
  }

  function enrichScrapsWithFetchedArticles(fetched) {
    if (!Array.isArray(fetched) || state.scraps.length === 0) return;
    const byId = new Map();
    fetched.forEach((a) => {
      if (a && a.id) byId.set(String(a.id), a);
    });
    let changed = false;
    state.scraps = state.scraps.map((entry) => {
      const fresh = byId.get(String(entry.id));
      if (!fresh) return entry;
      changed = true;
      return (
        normalizeScrapEntry(
          {
            ...fresh,
            ...entry,
            english_title: entry.english_title || fresh.english_title || '',
            summary_en: entry.summary_en || fresh.summary_en || '',
            pm_insights_en: entry.pm_insights_en || fresh.pm_insights_en || '',
            scrapped_at: entry.scrapped_at,
            scrapped_order: entry.scrapped_order
          },
          0
        ) || entry
      );
    });
    if (changed) saveScraps();
  }

  function getScrapEntry(id) {
    if (!id) return null;
    return state.scraps.find((item) => item.id === String(id)) || null;
  }

  function isScrapped(id) {
    return Boolean(getScrapEntry(id));
  }

  function updateScrapCountUI() {
    const count = state.scraps.length;
    setTextById('scrap-library-count', String(count));
    setTextById(
      'scrap-view-total-badge',
      state.lang === 'en' ? `${count} ${count === 1 ? 'article' : 'articles'} saved` : `총 ${count}건 보관 중`
    );
    const btn = document.getElementById('scrap-library-btn');
    if (btn) {
      const active = state.view === 'scraps';
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    }
  }

  function toggleScrap(article) {
    if (!article) return;
    const id = String(article.id || article.source_url || article.original_title || '').trim();
    if (!id) return;

    if (isScrapped(id)) {
      state.scraps = state.scraps.filter((item) => item.id !== id);
    } else {
      const topOrder = state.scraps.reduce((max, item) => Math.max(max, Number(item.scrapped_order) || 0), Date.now());
      const entry = normalizeScrapEntry(
        { ...article, id, scrapped_at: new Date().toISOString(), scrapped_order: topOrder + 1 },
        0
      );
      if (entry) {
        state.scraps.unshift(entry);
        sortScrapsNewestFirst(state.scraps);
      }
    }
    saveScraps();
    updateScrapCountUI();
    updateCategoryTabsUI();
    updateScrapCategoryTabsUI();
    renderArticles();
    renderScrapLibrary();
  }

  function renderBackupNotice() {
    const el = document.getElementById('scrap-backup-notice');
    if (!el) return;
    if (!state.backupNotice) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    const info = state.backupNotice;
    let msg = '';
    if (info.type === 'exported') {
      msg =
        state.lang === 'en'
          ? `Exported ${info.total} saved ${info.total === 1 ? 'article' : 'articles'} to JSON.`
          : `스크랩 ${info.total}건을 JSON 파일로 내보냈습니다.`;
    } else if (info.type === 'imported') {
      msg =
        state.lang === 'en'
          ? `Imported ${info.added} new ${info.added === 1 ? 'article' : 'articles'} (${info.skipped} duplicate${info.skipped === 1 ? '' : 's'} skipped · ${info.total} total).`
          : `스크랩 ${info.added}건을 새로 가져왔습니다 (중복 ${info.skipped}건 제외 · 총 ${info.total}건).`;
    } else {
      msg =
        state.lang === 'en'
          ? 'Could not import file. Please choose a valid scrap JSON file.'
          : '파일을 가져오지 못했습니다. 유효한 스크랩 JSON 파일인지 확인해 주세요.';
    }
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  function exportScrapsJson() {
    const jsonStr = JSON.stringify(state.scraps, null, 2);
    const now = new Date();
    const filename = `daily_brief_scraps_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.json`;
    try {
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 200);
    } catch (_) {}
    state.backupNotice = { type: 'exported', total: state.scraps.length };
    renderBackupNotice();
  }

  function mergeImportedScraps(text) {
    const parsed = typeof text === 'string' ? JSON.parse(text) : text;
    const list = extractScrapArray(parsed);
    if (!Array.isArray(list)) throw new Error('Invalid JSON');

    const byId = new Map();
    const byUrl = new Map();
    state.scraps.forEach((e) => {
      byId.set(e.id, e);
      if (e.source_url && e.source_url !== '#') byUrl.set(e.source_url, e);
    });

    let added = 0;
    let skipped = 0;
    list.forEach((raw, idx) => {
      const norm = normalizeScrapEntry(raw, idx);
      if (!norm) return;
      const dupId = byId.has(norm.id);
      const dupUrl = norm.source_url && norm.source_url !== '#' && byUrl.has(norm.source_url);
      if (dupId || dupUrl) {
        skipped += 1;
        const target = dupId ? byId.get(norm.id) : byUrl.get(norm.source_url);
        if (target) {
          if (!target.english_title && norm.english_title) target.english_title = norm.english_title;
          if (!target.summary_en && norm.summary_en) target.summary_en = norm.summary_en;
          if (!target.pm_insights_en && norm.pm_insights_en) target.pm_insights_en = norm.pm_insights_en;
        }
        return;
      }
      state.scraps.push(norm);
      byId.set(norm.id, norm);
      if (norm.source_url && norm.source_url !== '#') byUrl.set(norm.source_url, norm);
      added += 1;
    });

    sortScrapsNewestFirst(state.scraps);
    saveScraps();
    enrichScrapsWithFetchedArticles(state.articles);
    state.backupNotice = { type: 'imported', added, skipped, total: state.scraps.length };
    updateScrapCountUI();
    updateCategoryTabsUI();
    updateScrapCategoryTabsUI();
    renderArticles();
    renderScrapLibrary();
    renderBackupNotice();
  }

  function handleImportFileChange(e) {
    const input = e && e.target;
    const file = input && input.files && input.files[0];
    if (!file) return;
    const done = (text) => {
      try {
        mergeImportedScraps(text);
      } catch (_) {
        state.backupNotice = { type: 'error' };
        renderBackupNotice();
      } finally {
        input.value = '';
      }
    };
    if (typeof file.text === 'function') {
      file.text().then(done).catch(() => {
        state.backupNotice = { type: 'error' };
        renderBackupNotice();
        input.value = '';
      });
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => done(String((ev.target && ev.target.result) || ''));
      reader.onerror = () => {
        state.backupNotice = { type: 'error' };
        renderBackupNotice();
        input.value = '';
      };
      reader.readAsText(file, 'utf-8');
    }
  }

  function isScrapHash() {
    return (window.location.hash || '').trim().toLowerCase() === '#scraps';
  }

  function setView(nextView) {
    state.view = nextView === 'scraps' ? 'scraps' : 'briefing';
    const filterBar = document.getElementById('filter-bar');
    const archiveBar = document.getElementById('archive-bar');
    const mainContent = document.getElementById('main-content');
    const scrapView = document.getElementById('scrap-library-view');

    if (state.view === 'scraps') {
      if (filterBar) filterBar.classList.add('hidden');
      if (archiveBar) archiveBar.classList.add('hidden');
      if (mainContent) mainContent.classList.add('hidden');
      if (scrapView) scrapView.classList.remove('hidden');
      updateScrapCountUI();
      updateScrapCategoryTabsUI();
      renderScrapLibrary();
    } else {
      if (scrapView) scrapView.classList.add('hidden');
      if (filterBar) filterBar.classList.remove('hidden');
      if (archiveBar && state.archiveIssues.length > 0) archiveBar.classList.remove('hidden');
      if (mainContent) mainContent.classList.remove('hidden');
      updateScrapCountUI();
      updateCategoryTabsUI();
      renderArticles();
    }
  }

  function syncViewWithHash() {
    setView(isScrapHash() ? 'scraps' : 'briefing');
  }

  function openScrapLibrary() {
    if (!isScrapHash()) window.location.hash = '#scraps';
    setView('scraps');
  }

  function closeScrapLibrary() {
    if (isScrapHash()) window.location.hash = '';
    setView('briefing');
  }

  function initTheme() {
    const saved = getStorage(STORAGE_KEYS.THEME, null);
    if (saved === 'dark') {
      state.darkMode = true;
    } else if (saved === 'light') {
      state.darkMode = false;
    } else {
      state.darkMode = Boolean(window.matchMedia) && window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    applyTheme();

    if (window.matchMedia) {
      try {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        mq.addEventListener('change', (e) => {
          if (getStorage(STORAGE_KEYS.THEME, null) === null) {
            state.darkMode = e.matches;
            applyTheme();
          }
        });
      } catch (_) {}
    }
  }

  function applyTheme() {
    const strings = t();
    document.documentElement.classList.toggle('dark', state.darkMode);
    setTextById('theme-icon', state.darkMode ? '☀' : '☾');
    setTextById('theme-label', state.darkMode ? strings.lightMode : strings.darkMode);
    setAttrById('theme-toggle', 'aria-pressed', state.darkMode ? 'true' : 'false');
    setAttrById('theme-toggle', 'aria-label', strings.themeToggleAria);
  }

  function toggleTheme() {
    state.darkMode = !state.darkMode;
    setStorage(STORAGE_KEYS.THEME, state.darkMode ? 'dark' : 'light');
    applyTheme();
  }

  function initLang() {
    state.lang = getStorage(STORAGE_KEYS.LANG, 'ko') === 'en' ? 'en' : 'ko';
    applyLanguageUI();
  }

  function toggleLang() {
    state.lang = state.lang === 'ko' ? 'en' : 'ko';
    setStorage(STORAGE_KEYS.LANG, state.lang);
    applyLanguageUI();
    renderMetrics(state.articles);
    updateCategoryTabsUI();
    updateScrapCategoryTabsUI();
    renderArticles();
    renderScrapLibrary();
    renderBackupNotice();
  }

  function applyLanguageUI() {
    const s = t();
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'ko';
    document.title = s.docTitle;

    setTextById('header-badge-text', s.headerBadge);
    setTextById('header-title', s.headerTitle);
    setTextById('header-subtitle', s.headerSubtitle);
    setTextById('header-byline-desk', s.bylineDesk);
    setTextById('header-byline-note', s.bylineNote);
    updateArchiveUI();

    const fmtUpd = formatTimestamp(state.updatedAt);
    setTextById('last-updated', `${s.lastUpdatedPrefix}${fmtUpd}`);
    setTextById('footer-updated-at', `${s.footerUpdatedPrefix}${fmtUpd}`);

    setTextById('scrap-library-btn-label', s.headerScrapBtnLabel);
    setAttrById('scrap-library-btn', 'aria-label', s.headerScrapBtnAria);
    updateScrapCountUI();

    setAttrById('lang-toggle', 'aria-label', s.langToggleAria);
    setAttrById('lang-toggle', 'aria-pressed', state.lang === 'en' ? 'true' : 'false');
    const optKo = document.getElementById('lang-opt-ko');
    const optEn = document.getElementById('lang-opt-en');
    if (optKo) {
      optKo.textContent = s.langKoLabel;
      optKo.className = state.lang === 'ko' ? 'lang-active' : 'lang-inactive';
    }
    if (optEn) {
      optEn.textContent = s.langEnLabel;
      optEn.className = state.lang === 'en' ? 'lang-active' : 'lang-inactive';
    }

    setAttrById('overview-section', 'aria-label', s.overviewAria);
    setTextById('exec-summary-heading', s.execSummaryHeading);
    setTextById('exec-summary-badge', s.execSummaryBadge);
    setTextById('metrics-heading', s.metricsHeading);
    setTextById('stat-total-label', s.statTotalLabel);
    setTextById('stat-avg-label', s.statAvgLabel);
    setTextById('metric-title-golf', s.metricTitleGolf);
    setTextById('metric-title-ai', s.metricTitleAi);
    setTextById('metric-title-macro', s.metricTitleMacro);
    setTextById('metric-title-sci', s.metricTitleSci);

    setAttrById('filter-bar', 'aria-label', s.filterBarAria);
    setAttrById('category-tabs', 'aria-label', s.categoryTabsAria);
    setTextById('sort-label', s.sortLabel);
    setAttrById('sort-select', 'aria-label', s.sortSelectAria);
    setTextById('sort-opt-importance', s.sortImportance);
    setTextById('sort-opt-latest', s.sortLatest);

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.placeholder = s.searchPlaceholder;
      searchInput.setAttribute('aria-label', s.searchAria);
    }
    setAttrById('search-clear', 'aria-label', s.searchClearAria);
    setTextById('inline-reset-btn', s.inlineResetBtn);

    setAttrById('scrap-library-view', 'aria-label', s.scrapViewAria);
    setTextById('back-to-briefing-label', s.backToBriefingLabel);
    setTextById('scrap-export-label', s.scrapExportLabel);
    setAttrById('scrap-export-btn', 'aria-label', s.scrapExportAria);
    setTextById('scrap-import-label', s.scrapImportLabel);
    setAttrById('scrap-import-btn', 'aria-label', s.scrapImportAria);
    setTextById('scrap-view-badge', s.scrapViewBadge);
    setTextById('scrap-view-heading', s.scrapViewHeading);
    setTextById('scrap-view-subtitle', s.scrapViewSubtitle);
    setAttrById('scrap-filter-bar', 'aria-label', s.scrapFilterBarAria);
    setAttrById('scrap-category-tabs', 'aria-label', s.scrapCategoryTabsAria);

    const scrapSearch = document.getElementById('scrap-search-input');
    if (scrapSearch) {
      scrapSearch.placeholder = s.scrapSearchPlaceholder;
      scrapSearch.setAttribute('aria-label', s.scrapSearchAria);
    }
    setAttrById('scrap-search-clear', 'aria-label', s.scrapSearchClearAria);
    setTextById('scrap-inline-reset-btn', s.scrapInlineResetBtn);

    setAttrById('loading-skeleton', 'aria-label', s.loadingAria);
    setTextById('error-heading', s.errorHeading);
    setTextById(
      'error-message',
      state.lastError
        ? state.lang === 'en'
          ? `Could not load ${DATA_PATH} (${state.lastError}).`
          : `데이터(${DATA_PATH})를 불러오지 못했습니다 (${state.lastError}).`
        : s.errorDefaultMsg
    );
    setTextById('retry-btn', s.retryBtn);

    setAttrById('top-story-section', 'aria-label', s.topStorySectionAria);
    setTextById('top-story-heading', s.topStoryHeading);
    setTextById('top-story-badge', s.topStoryBadge);
    setAttrById('articles-grid-section', 'aria-label', s.gridSectionAria);
    setTextById('grid-section-heading', s.gridHeadingDefault);

    setTextById('footer-disclaimer-title', s.footerDisclaimerTitle);
    setTextById('footer-disclaimer-body', s.footerDisclaimerBody);
    setTextById('footer-sister-link', s.footerSisterLink);
    setTextById('back-to-top', s.backToTop);

    setAttrById('archive-bar', 'aria-label', s.archiveBarAria);
    setTextById('archive-bar-label', s.archiveBarLabel);
    setTextById('archive-prev-btn', s.archivePrevBtn);
    setTextById('archive-next-btn', s.archiveNextBtn);
    setAttrById('archive-prev-btn', 'aria-label', s.archivePrevAria);
    setAttrById('archive-next-btn', 'aria-label', s.archiveNextAria);
    setAttrById('archive-date-select', 'aria-label', s.archiveSelectAria);
    setTextById('archive-past-pill', s.archivePastPill);
    setTextById('archive-return-today-btn', s.archiveReturnToday);

    const execText = document.getElementById('exec-summary-text');
    if (execText && state.hasLoadedData) {
      execText.textContent = pickArticleField(state.executiveSummaryEn, state.executiveSummary);
    }
    applyTheme();
  }

  function initFilters() {
    const valid = ['all', 'Golf & Sports Tech', 'AI Agents & LLM', 'US-Korea Macro Economy', 'Science & Research'];
    const savedCat = getStorage(STORAGE_KEYS.CATEGORY, 'all');
    state.category = valid.includes(savedCat) ? savedCat : 'all';
    state.sort = getStorage(STORAGE_KEYS.SORT, 'importance') === 'latest' ? 'latest' : 'importance';
    const sortEl = document.getElementById('sort-select');
    if (sortEl) sortEl.value = state.sort;
    updateCategoryTabsUI();
    updateScrapCategoryTabsUI();
  }

  function countByCategory(list) {
    return {
      all: list.length,
      'Golf & Sports Tech': list.filter((a) => resolveArticleCategory(a) === 'Golf & Sports Tech').length,
      'AI Agents & LLM': list.filter((a) => resolveArticleCategory(a) === 'AI Agents & LLM').length,
      'US-Korea Macro Economy': list.filter((a) => resolveArticleCategory(a) === 'US-Korea Macro Economy').length,
      'Science & Research': list.filter((a) => resolveArticleCategory(a) === 'Science & Research').length
    };
  }

  function updateCategoryTabsUI() {
    const s = t();
    const counts = countByCategory(state.articles);
    document.querySelectorAll('.cat-tab').forEach((tab) => {
      const cat = tab.getAttribute('data-category') || 'all';
      tab.setAttribute('aria-selected', cat === state.category ? 'true' : 'false');
      const suffix = state.hasLoadedData || state.articles.length > 0 ? ` ${counts[cat] ?? 0}` : '';
      if (cat === 'all') {
        tab.textContent = `${s.tabAll}${suffix}`;
      } else {
        const meta = getCategoryMeta(cat);
        tab.textContent = `${state.lang === 'en' ? meta.tabEnText : meta.tabKoText}${suffix}`;
      }
    });

    document.querySelectorAll('.metric-cat-btn').forEach((btn) => {
      const cat = btn.getAttribute('data-metric-category');
      btn.setAttribute('aria-pressed', state.category === cat ? 'true' : 'false');
    });
  }

  function updateScrapCategoryTabsUI() {
    const s = t();
    const counts = countByCategory(state.scraps);
    document.querySelectorAll('.scrap-cat-tab').forEach((tab) => {
      const cat = tab.getAttribute('data-scrap-category') || 'all';
      tab.setAttribute('aria-selected', cat === state.scrapCategory ? 'true' : 'false');
      const val = counts[cat] ?? 0;
      if (cat === 'all') {
        tab.textContent = `${s.tabAll} ${val}`;
      } else {
        const meta = getCategoryMeta(cat);
        tab.textContent = `${state.lang === 'en' ? meta.tabEnText : meta.tabKoText} ${val}`;
      }
    });
  }

  function renderMetrics(articles) {
    const list = Array.isArray(articles) ? articles : [];
    const total = list.length;
    const c = countByCategory(list);
    const high = list.filter((a) => (Number(a.importance_score) || 0) >= 9).length;
    const avg =
      total > 0 ? (list.reduce((sum, a) => sum + (Number(a.importance_score) || 0), 0) / total).toFixed(1) : '0.0';

    if (!state.hasLoadedData && total === 0) return;

    if (state.lang === 'en') {
      setTextById('stat-total', `${total}`);
      setTextById('stat-golf', `${c['Golf & Sports Tech']}`);
      setTextById('stat-ai', `${c['AI Agents & LLM']}`);
      setTextById('stat-macro', `${c['US-Korea Macro Economy']}`);
      setTextById('stat-sci', `${c['Science & Research']}`);
      setTextById('stat-avg', `${avg} / 10`);
      setTextById('stat-high-priority', `Top (9+) ${high}`);
    } else {
      setTextById('stat-total', `${total}건`);
      setTextById('stat-golf', `${c['Golf & Sports Tech']}건`);
      setTextById('stat-ai', `${c['AI Agents & LLM']}건`);
      setTextById('stat-macro', `${c['US-Korea Macro Economy']}건`);
      setTextById('stat-sci', `${c['Science & Research']}건`);
      setTextById('stat-avg', `${avg} / 10`);
      setTextById('stat-high-priority', `핵심(9점+) ${high}건`);
    }

    const setWidth = (id, count) => {
      const el = document.getElementById(id);
      if (el) el.style.width = total > 0 ? `${(count / total) * 100}%` : '25%';
    };
    setWidth('bar-golf', c['Golf & Sports Tech']);
    setWidth('bar-ai', c['AI Agents & LLM']);
    setWidth('bar-macro', c['US-Korea Macro Economy']);
    setWidth('bar-sci', c['Science & Research']);
  }

  function createBookmarkIcon(saved) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '13');
    svg.setAttribute('height', '13');
    svg.setAttribute('fill', saved ? 'currentColor' : 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z');
    svg.appendChild(path);
    return svg;
  }

  function createScoreBadge(score, showDots) {
    const wrap = document.createElement('span');
    wrap.className = `score-tag tabular-nums${score >= 9 ? ' is-high' : ''}`;

    if (showDots) {
      const dots = document.createElement('span');
      dots.className = 'score-dots';
      dots.setAttribute('aria-hidden', 'true');
      for (let i = 1; i <= 10; i += 1) {
        const d = document.createElement('span');
        d.className = `score-dot${i <= score ? ' is-filled' : ''}`;
        dots.appendChild(d);
      }
      wrap.appendChild(dots);
    }

    const text = document.createElement('span');
    text.textContent = state.lang === 'en' ? `Score ${score}/10` : `중요도 ${score}/10`;
    wrap.appendChild(text);
    return wrap;
  }

  function createScrapButton(article, inLibrary) {
    const s = t();
    const id = String(article.id || article.source_url || article.original_title || '').trim();
    const saved = isScrapped(id);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-scrap-id', id);
    btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    btn.setAttribute('aria-label', saved ? s.scrapBtnAriaRemove : s.scrapBtnAriaSave);
    btn.className = inLibrary ? 'scrap-btn is-unscrap' : saved ? 'scrap-btn is-saved' : 'scrap-btn';

    btn.appendChild(createBookmarkIcon(saved));
    const lbl = document.createElement('span');
    lbl.textContent = inLibrary ? s.unscrapBtnLabel : saved ? s.scrappedBtnLabel : s.scrapBtnLabel;
    btn.appendChild(lbl);

    btn.addEventListener('click', () => toggleScrap(article));
    return btn;
  }

  function createFooterBlock(article, inLibrary) {
    const s = t();
    const wrap = document.createElement('div');
    wrap.className = 'story-footer';

    if (Array.isArray(article.tags) && article.tags.length > 0) {
      const tagRow = document.createElement('div');
      tagRow.className = 'tag-row';
      article.tags.forEach((tag) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'tag-chip';
        chip.textContent = `#${tag}`;
        chip.addEventListener('click', () => {
          if (inLibrary || state.view === 'scraps') setScrapSearchQuery(String(tag));
          else setSearchQuery(String(tag));
        });
        tagRow.appendChild(chip);
      });
      wrap.appendChild(tagRow);
    }

    const scrapEntry = getScrapEntry(article.id || article.source_url || article.original_title);
    if (scrapEntry && scrapEntry.scrapped_at) {
      const ts = document.createElement('p');
      ts.className = 'scrap-timestamp tabular-nums';
      ts.textContent = `${s.scrappedTimePrefix}${formatTimestamp(scrapEntry.scrapped_at)}`;
      wrap.appendChild(ts);
    }

    const row = document.createElement('div');
    row.className = 'story-byline-row';

    const src = document.createElement('span');
    src.className = 'story-source tabular-nums';
    src.textContent = `${article.source_name || ''} · ${article.published_date || ''}`;

    const link = document.createElement('a');
    link.href = article.source_url || '#';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'story-link';
    link.textContent = s.readOriginal;

    row.appendChild(src);
    row.appendChild(link);
    wrap.appendChild(row);
    return wrap;
  }

  function createPmBox(meta, headingText, insightsText) {
    const box = document.createElement('div');
    box.className = `pm-pullout pm-pullout--${meta.key}`;
    const lbl = document.createElement('p');
    lbl.className = 'pm-pullout-label';
    lbl.textContent = headingText;
    const body = document.createElement('p');
    body.className = 'pm-pullout-text';
    body.textContent = insightsText;
    box.appendChild(lbl);
    box.appendChild(body);
    return box;
  }

  function createArticleCard(article, isCover, inLibrary, isFeatured) {
    const s = t();
    const catName = resolveArticleCategory(article);
    const meta = getCategoryMeta(catName);
    const score = Number(article.importance_score) || 0;
    const title = pickArticleField(article.english_title, article.korean_title || article.original_title);
    const summary = pickArticleField(article.summary_en, article.summary);
    const insights = pickArticleField(article.pm_insights_en, article.pm_insights);

    if (isCover) {
      const art = document.createElement('article');
      art.className = 'cover-spread';

      const left = document.createElement('div');
      const topBar = document.createElement('div');
      topBar.className = 'cover-meta-bar';

      const badge = document.createElement('span');
      badge.className = `cat-badge cat-badge--${meta.key}`;
      badge.textContent = formatCategoryBadgeText(meta);

      const rightCtrl = document.createElement('div');
      rightCtrl.className = 'cover-meta-right';
      rightCtrl.appendChild(createScoreBadge(score, true));
      rightCtrl.appendChild(createScrapButton(article, false));

      topBar.appendChild(badge);
      topBar.appendChild(rightCtrl);
      left.appendChild(topBar);

      const h3 = document.createElement('h3');
      h3.className = 'cover-headline';
      h3.textContent = title;
      left.appendChild(h3);

      const orig = document.createElement('p');
      orig.className = 'cover-orig-title';
      orig.textContent = article.original_title || '';
      left.appendChild(orig);

      const sum = document.createElement('p');
      sum.className = 'cover-summary';
      sum.textContent = summary;
      left.appendChild(sum);

      left.appendChild(createFooterBlock(article, false));

      const right = document.createElement('div');
      right.className = 'cover-visual-col';

      const figure = document.createElement('div');
      figure.className = 'cover-art-frame';
      const img = document.createElement('img');
      img.src = meta.artSrc;
      img.alt = meta.label;
      img.decoding = 'async';
      figure.appendChild(img);

      const artWrap = document.createElement('div');
      artWrap.appendChild(figure);

      const cap = document.createElement('div');
      cap.className = 'cover-art-caption';
      const capLeft = document.createElement('span');
      capLeft.textContent = s.coverGraphicCaption;
      const capRight = document.createElement('span');
      capRight.textContent = meta.label;
      cap.appendChild(capLeft);
      cap.appendChild(capRight);
      artWrap.appendChild(cap);

      right.appendChild(artWrap);
      right.appendChild(createPmBox(meta, s.pmHeadingHero, insights));

      art.appendChild(left);
      art.appendChild(right);
      return art;
    }

    const card = document.createElement('article');
    card.className = `story-card${isFeatured ? ' is-featured' : ''}`;

    const body = document.createElement('div');
    const top = document.createElement('div');
    top.className = 'story-top';

    const badge = document.createElement('span');
    badge.className = `cat-badge cat-badge--${meta.key}`;
    badge.textContent = formatCategoryBadgeText(meta);

    const ctrl = document.createElement('div');
    ctrl.className = 'story-top-right';
    ctrl.appendChild(createScoreBadge(score, false));
    ctrl.appendChild(createScrapButton(article, Boolean(inLibrary)));

    top.appendChild(badge);
    top.appendChild(ctrl);
    body.appendChild(top);

    const h3 = document.createElement('h3');
    h3.className = 'story-title';
    h3.textContent = title;
    body.appendChild(h3);

    const orig = document.createElement('p');
    orig.className = 'story-orig';
    orig.textContent = article.original_title || '';
    body.appendChild(orig);

    const sum = document.createElement('p');
    sum.className = 'story-summary';
    sum.textContent = summary;
    body.appendChild(sum);

    body.appendChild(createPmBox(meta, s.pmHeadingCard, insights));

    card.appendChild(body);
    card.appendChild(createFooterBlock(article, Boolean(inLibrary)));
    return card;
  }

  function matchesSearch(article, q) {
    if (!q) return true;
    const cat = resolveArticleCategory(article);
    const meta = getCategoryMeta(cat);
    const fields = [
      article.id,
      article.korean_title,
      article.english_title,
      article.original_title,
      article.summary,
      article.summary_en,
      article.pm_insights,
      article.pm_insights_en,
      article.source_name,
      cat,
      meta.label,
      meta.koLabel,
      meta.enLabel
    ];
    if (fields.some((f) => typeof f === 'string' && f.toLowerCase().includes(q))) return true;
    return Array.isArray(article.tags) && article.tags.some((tg) => String(tg).toLowerCase().includes(q));
  }

  function updateActiveFilterBar(count) {
    const box = document.getElementById('active-filter-status');
    const txt = document.getElementById('active-filter-text');
    if (!box || !txt) return;
    const hasCat = state.category !== 'all';
    const hasQ = state.search.trim().length > 0;
    if (!hasCat && !hasQ) {
      box.classList.add('hidden');
      return;
    }
    const parts = [];
    if (state.lang === 'en') {
      if (hasCat) parts.push(`Section: ${state.category}`);
      if (hasQ) parts.push(`Search: "${state.search.trim()}"`);
      txt.textContent = `Filtered (${parts.join(' · ')}) — ${count} ${count === 1 ? 'story' : 'stories'}`;
    } else {
      if (hasCat) parts.push(`섹션: ${getCategoryMeta(state.category).koLabel}`);
      if (hasQ) parts.push(`검색: "${state.search.trim()}"`);
      txt.textContent = `적용된 필터 (${parts.join(' · ')}) — 총 ${count}건`;
    }
    box.classList.remove('hidden');
  }

  function updateScrapActiveFilterBar(count) {
    const box = document.getElementById('scrap-active-filter-status');
    const txt = document.getElementById('scrap-active-filter-text');
    if (!box || !txt) return;
    const hasCat = state.scrapCategory !== 'all';
    const hasQ = state.scrapSearch.trim().length > 0;
    if (!hasCat && !hasQ) {
      box.classList.add('hidden');
      return;
    }
    const parts = [];
    if (state.lang === 'en') {
      if (hasCat) parts.push(`Section: ${state.scrapCategory}`);
      if (hasQ) parts.push(`Search: "${state.scrapSearch.trim()}"`);
      txt.textContent = `Library (${parts.join(' · ')}) — ${count} saved`;
    } else {
      if (hasCat) parts.push(`섹션: ${getCategoryMeta(state.scrapCategory).koLabel}`);
      if (hasQ) parts.push(`검색: "${state.scrapSearch.trim()}"`);
      txt.textContent = `보관함 필터 (${parts.join(' · ')}) — 총 ${count}건`;
    }
    box.classList.remove('hidden');
  }

  function setSearchQuery(q) {
    state.search = q;
    const input = document.getElementById('search-input');
    const clear = document.getElementById('search-clear');
    if (input) input.value = q;
    if (clear) clear.classList.toggle('hidden', !q);
    renderArticles();
  }

  function setScrapSearchQuery(q) {
    state.scrapSearch = q;
    const input = document.getElementById('scrap-search-input');
    const clear = document.getElementById('scrap-search-clear');
    if (input) input.value = q;
    if (clear) clear.classList.toggle('hidden', !q);
    renderScrapLibrary();
  }

  function resetAllFilters() {
    state.category = 'all';
    state.sort = 'importance';
    state.search = '';
    setStorage(STORAGE_KEYS.CATEGORY, 'all');
    setStorage(STORAGE_KEYS.SORT, 'importance');
    const sortEl = document.getElementById('sort-select');
    if (sortEl) sortEl.value = 'importance';
    setSearchQuery('');
    updateCategoryTabsUI();
  }

  function resetScrapFilters() {
    state.scrapCategory = 'all';
    state.scrapSearch = '';
    setScrapSearchQuery('');
    updateScrapCategoryTabsUI();
  }

  function renderArticles() {
    const topSec = document.getElementById('top-story-section');
    const topBox = document.getElementById('top-story-container');
    const gridSec = document.getElementById('articles-grid-section');
    const gridBox = document.getElementById('articles-grid');
    const empty = document.getElementById('empty-state');
    const countLbl = document.getElementById('feed-count-label');
    const s = t();

    if (!state.hasLoadedData && state.articles.length === 0) return;

    const q = state.search.trim().toLowerCase();
    const filtered = state.articles.filter((a) => {
      if (state.category !== 'all' && resolveArticleCategory(a) !== state.category) return false;
      return matchesSearch(a, q);
    });

    updateActiveFilterBar(filtered.length);

    if (filtered.length === 0) {
      if (topSec) topSec.classList.add('hidden');
      if (gridSec) gridSec.classList.add('hidden');
      setTextById('empty-heading', s.emptyFilterHeading);
      setTextById('empty-desc', s.emptyFilterDesc);
      setTextById('reset-filter-btn', s.emptyFilterBtn);
      if (empty) empty.classList.remove('hidden');
      return;
    }

    if (empty) empty.classList.add('hidden');

    let topIdx = 0;
    let bestScore = -1;
    let bestDate = '';
    filtered.forEach((a, idx) => {
      const sc = Number(a.importance_score) || 0;
      const dt = String(a.published_date || '');
      if (sc > bestScore || (sc === bestScore && state.sort === 'latest' && dt.localeCompare(bestDate) > 0)) {
        bestScore = sc;
        bestDate = dt;
        topIdx = idx;
      }
    });

    const topArticle = filtered[topIdx];
    const rest = filtered.filter((_, idx) => idx !== topIdx);
    rest.sort((a, b) => {
      if (state.sort === 'latest') {
        const d = String(b.published_date || '').localeCompare(String(a.published_date || ''));
        if (d !== 0) return d;
        return (Number(b.importance_score) || 0) - (Number(a.importance_score) || 0);
      }
      const sc = (Number(b.importance_score) || 0) - (Number(a.importance_score) || 0);
      if (sc !== 0) return sc;
      return String(b.published_date || '').localeCompare(String(a.published_date || ''));
    });

    if (topBox && topSec) {
      topBox.replaceChildren(createArticleCard(topArticle, true, false, false));
      topSec.classList.remove('hidden');
    }

    if (gridBox && gridSec) {
      gridBox.replaceChildren();
      if (rest.length > 0) {
        rest.forEach((article, idx) => {
          gridBox.appendChild(createArticleCard(article, false, false, idx < 2));
        });
        if (countLbl) {
          countLbl.textContent =
            state.lang === 'en'
              ? `${rest.length} more ${rest.length === 1 ? 'story' : 'stories'}`
              : `커버 외 ${rest.length}편`;
        }
        gridSec.classList.remove('hidden');
      } else {
        gridSec.classList.add('hidden');
      }
    }
  }

  function renderScrapLibrary() {
    const groupsBox = document.getElementById('scrap-groups-container');
    const empty = document.getElementById('scrap-empty-state');
    const s = t();

    updateScrapCountUI();
    const q = state.scrapSearch.trim().toLowerCase();
    const sorted = sortScrapsNewestFirst(state.scraps.slice());
    const filtered = sorted.filter((entry) => {
      if (state.scrapCategory !== 'all' && resolveArticleCategory(entry) !== state.scrapCategory) return false;
      return matchesSearch(entry, q);
    });

    updateScrapActiveFilterBar(filtered.length);

    if (filtered.length === 0) {
      if (groupsBox) {
        groupsBox.replaceChildren();
        groupsBox.classList.add('hidden');
      }
      if (state.scraps.length === 0) {
        setTextById('scrap-empty-heading', s.emptyScrapHeading);
        setTextById('scrap-empty-desc', s.emptyScrapDesc);
        setTextById('scrap-empty-action-btn', s.emptyScrapBtn);
      } else {
        setTextById('scrap-empty-heading', s.emptyScrapFilterHeading);
        setTextById('scrap-empty-desc', s.emptyScrapFilterDesc);
        setTextById('scrap-empty-action-btn', s.emptyScrapFilterBtn);
      }
      if (empty) empty.classList.remove('hidden');
      return;
    }

    if (empty) empty.classList.add('hidden');
    if (!groupsBox) return;

    const groups = new Map();
    filtered.forEach((e) => {
      const k = getSavedDateKey(e);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(e);
    });

    groupsBox.replaceChildren();
    Array.from(groups.keys())
      .sort((a, b) => b.localeCompare(a))
      .forEach((dateKey) => {
        const entries = groups.get(dateKey) || [];
        const sec = document.createElement('section');
        sec.setAttribute('data-saved-date', dateKey);

        const head = document.createElement('div');
        head.className = 'scrap-date-header';

        const h3 = document.createElement('h3');
        h3.className = 'scrap-date-heading tabular-nums';
        h3.textContent = `${s.savedDatePrefix}${formatSavedDateGroupHeading(dateKey)}`;

        const cnt = document.createElement('span');
        cnt.className = 'scrap-date-count tabular-nums';
        cnt.textContent = state.lang === 'en' ? `${entries.length} saved` : `${entries.length}건 스크랩`;

        head.appendChild(h3);
        head.appendChild(cnt);
        sec.appendChild(head);

        const grid = document.createElement('div');
        grid.className = 'editorial-grid';
        entries.forEach((art) => grid.appendChild(createArticleCard(art, false, true, false)));
        sec.appendChild(grid);
        groupsBox.appendChild(sec);
      });

    groupsBox.classList.remove('hidden');
  }

  function parseIssueDateObj(dateStr) {
    const m = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return new Date();
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

  function isViewingPastIssue() {
    return Boolean(state.activeDate && state.latestDate && state.activeDate !== state.latestDate);
  }

  function getRequestedDateFromUrl() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const q = (sp.get('date') || '').trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
    } catch (_) {}
    return '';
  }

  function syncArchiveUrl(dateStr, push) {
    try {
      const url = new URL(window.location.href);
      if (dateStr && state.latestDate && dateStr !== state.latestDate) {
        url.searchParams.set('date', dateStr);
      } else {
        url.searchParams.delete('date');
      }
      if (push) window.history.pushState({ date: dateStr || '' }, '', url.toString());
      else window.history.replaceState({ date: dateStr || '' }, '', url.toString());
    } catch (_) {}
  }

  function updateArchiveUI() {
    const s = t();
    const isPast = isViewingPastIssue();
    const displayDate = state.activeDate ? parseIssueDateObj(state.activeDate) : new Date();
    setTextById('today-label', isPast ? s.archiveIssueLabel : s.todayLabel);
    setTextById('today-date', formatTodayDate(displayDate));
    document.title = isPast
      ? state.lang === 'en'
        ? `${state.activeDate} Archive — ${s.docTitle}`
        : `[지난 호 ${state.activeDate}] ${s.docTitle}`
      : s.docTitle;

    const bar = document.getElementById('archive-bar');
    const select = document.getElementById('archive-date-select');
    const prevBtn = document.getElementById('archive-prev-btn');
    const nextBtn = document.getElementById('archive-next-btn');
    const banner = document.getElementById('archive-past-banner');
    const bannerText = document.getElementById('archive-past-text');

    if (bar) {
      bar.classList.toggle('hidden', state.archiveIssues.length === 0 || state.view === 'scraps');
    }

    if (select && state.archiveIssues.length > 0) {
      select.replaceChildren();
      state.archiveIssues.forEach((issue, idx) => {
        const opt = document.createElement('option');
        opt.value = issue.date;
        const isLatest = issue.date === state.latestDate || idx === 0;
        if (state.lang === 'en') {
          opt.textContent = isLatest
            ? `${issue.date} (${s.archiveTodaySuffix} · ${issue.article_count})`
            : `${issue.date} (${issue.article_count} stories)`;
        } else {
          opt.textContent = isLatest
            ? `${issue.date} (${s.archiveTodaySuffix} · ${issue.article_count}건)`
            : `${issue.date} (${issue.article_count}건)`;
        }
        select.appendChild(opt);
      });
      const currentVal = state.activeDate || state.latestDate || state.archiveIssues[0].date;
      if (state.archiveIssues.some((i) => i.date === currentVal)) {
        select.value = currentVal;
      }
    }

    const curIdx = state.archiveIssues.findIndex((i) => i.date === (state.activeDate || state.latestDate));
    if (prevBtn) prevBtn.disabled = curIdx < 0 || curIdx >= state.archiveIssues.length - 1;
    if (nextBtn) nextBtn.disabled = curIdx <= 0;

    if (banner && bannerText) {
      if (isPast) {
        const dateLabel = formatTodayDate(parseIssueDateObj(state.activeDate));
        const cnt = state.articles.length;
        bannerText.textContent =
          state.lang === 'en'
            ? `Viewing ${dateLabel} archived edition (${cnt} ${cnt === 1 ? 'story' : 'stories'}).`
            : `${dateLabel} 지난 호 아카이브를 보고 있습니다 (${cnt}건 수록).`;
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }
  }

  async function fetchArchiveIndex() {
    try {
      const res = await fetch(`${ARCHIVE_INDEX_PATH}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const idx = await res.json();
      if (!idx || !Array.isArray(idx.issues)) return;
      state.archiveIssues = idx.issues.filter((i) => i && /^\d{4}-\d{2}-\d{2}$/.test(String(i.date || '')));
      if (!state.latestDate && state.archiveIssues.length > 0) {
        state.latestDate = state.archiveIssues[0].date;
      }
      updateArchiveUI();
    } catch (_) {
      // 아카이브 인덱스가 없어도 오늘 브리핑은 정상 표시
    }
  }

  async function selectIssueDate(dateStr, pushHistory) {
    const clean = String(dateStr || '').trim();
    const isTodayTarget = !clean || (state.latestDate && clean === state.latestDate);
    if (isTodayTarget) {
      syncArchiveUrl('', Boolean(pushHistory));
      await fetchNews('');
    } else {
      syncArchiveUrl(clean, Boolean(pushHistory));
      await fetchNews(clean);
    }
  }

  async function fetchNews(targetDate) {
    const skel = document.getElementById('loading-skeleton');
    const errEl = document.getElementById('error-state');
    const execSkel = document.getElementById('exec-summary-skeleton');
    const execText = document.getElementById('exec-summary-text');

    if (skel) skel.classList.remove('hidden');
    if (errEl) errEl.classList.add('hidden');

    const reqDate = typeof targetDate === 'string' ? targetDate.trim() : getRequestedDateFromUrl();
    const loadFromArchive = Boolean(reqDate && (!state.latestDate || reqDate !== state.latestDate));
    const urlPath = loadFromArchive ? `${ARCHIVE_DIR_PATH}/${reqDate}.json` : DATA_PATH;

    try {
      let res = await fetch(`${urlPath}?t=${Date.now()}`, { cache: 'no-store' });
      let effectivePath = urlPath;
      if (!res.ok && loadFromArchive) {
        // 요청한 아카이브 날짜 파일이 없으면 오늘 호로 폴백
        effectivePath = DATA_PATH;
        res = await fetch(`${DATA_PATH}?t=${Date.now()}`, { cache: 'no-store' });
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !Array.isArray(data.articles)) throw new Error('Invalid schema');

      const loadedDate = String(data.updated_at || '').slice(0, 10);
      if (effectivePath === DATA_PATH && /^\d{4}-\d{2}-\d{2}$/.test(loadedDate)) {
        state.latestDate = loadedDate;
        state.activeDate = loadedDate;
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(reqDate)) {
        state.activeDate = reqDate;
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(loadedDate)) {
        state.activeDate = loadedDate;
      }

      state.articles = data.articles;
      state.updatedAt = data.updated_at || '';
      state.executiveSummary = data.executive_summary || '';
      state.executiveSummaryEn = data.executive_summary_en || '';
      state.hasLoadedData = true;
      state.lastError = '';

      enrichScrapsWithFetchedArticles(state.articles);

      const s = t();
      const fmtUpd = formatTimestamp(state.updatedAt);
      setTextById('last-updated', `${s.lastUpdatedPrefix}${fmtUpd}`);
      setTextById('footer-updated-at', `${s.footerUpdatedPrefix}${fmtUpd}`);

      if (execSkel) execSkel.classList.add('hidden');
      if (execText) {
        execText.textContent = pickArticleField(state.executiveSummaryEn, state.executiveSummary);
        execText.classList.remove('hidden');
      }

      updateArchiveUI();
      renderMetrics(state.articles);
      updateCategoryTabsUI();
      updateScrapCategoryTabsUI();
      if (skel) skel.classList.add('hidden');
      renderArticles();
      renderScrapLibrary();
    } catch (err) {
      state.lastError = err && err.message ? err.message : 'Error';
      if (skel) skel.classList.add('hidden');
      if (execSkel) execSkel.classList.add('hidden');
      if (errEl) errEl.classList.remove('hidden');
      setTextById(
        'error-message',
        state.lang === 'en'
          ? `Could not load ${urlPath} (${state.lastError}).`
          : `데이터(${urlPath})를 불러오지 못했습니다 (${state.lastError}).`
      );
      renderScrapLibrary();
    }
  }

  function bindEvents() {
    const on = (id, ev, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener(ev, fn);
    };

    on('lang-toggle', 'click', toggleLang);
    on('theme-toggle', 'click', toggleTheme);
    on('scrap-library-btn', 'click', openScrapLibrary);
    on('back-to-briefing-btn', 'click', closeScrapLibrary);
    on('scrap-export-btn', 'click', exportScrapsJson);

    const importInput = document.getElementById('scrap-import-input');
    on('scrap-import-btn', 'click', () => {
      if (importInput) importInput.click();
    });
    if (importInput) importInput.addEventListener('change', handleImportFileChange);

    window.addEventListener('hashchange', syncViewWithHash);
    window.addEventListener('popstate', () => {
      syncViewWithHash();
      const urlDate = getRequestedDateFromUrl();
      const target = urlDate || state.latestDate || '';
      if (target !== state.activeDate) {
        fetchNews(urlDate);
      }
    });

    on('archive-date-select', 'change', (e) => {
      selectIssueDate(e.target.value, true);
    });
    on('archive-prev-btn', 'click', () => {
      const idx = state.archiveIssues.findIndex((i) => i.date === (state.activeDate || state.latestDate));
      if (idx >= 0 && idx < state.archiveIssues.length - 1) {
        selectIssueDate(state.archiveIssues[idx + 1].date, true);
      }
    });
    on('archive-next-btn', 'click', () => {
      const idx = state.archiveIssues.findIndex((i) => i.date === (state.activeDate || state.latestDate));
      if (idx > 0) {
        selectIssueDate(state.archiveIssues[idx - 1].date, true);
      }
    });
    on('archive-return-today-btn', 'click', () => {
      selectIssueDate('', true);
    });

    document.querySelectorAll('.cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.category = tab.getAttribute('data-category') || 'all';
        setStorage(STORAGE_KEYS.CATEGORY, state.category);
        updateCategoryTabsUI();
        renderArticles();
      });
    });

    document.querySelectorAll('.scrap-cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.scrapCategory = tab.getAttribute('data-scrap-category') || 'all';
        updateScrapCategoryTabsUI();
        renderScrapLibrary();
      });
    });

    document.querySelectorAll('.metric-cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-metric-category') || 'all';
        state.category = state.category === cat ? 'all' : cat;
        setStorage(STORAGE_KEYS.CATEGORY, state.category);
        updateCategoryTabsUI();
        renderArticles();
      });
    });

    on('sort-select', 'change', (e) => {
      state.sort = e.target.value === 'latest' ? 'latest' : 'importance';
      setStorage(STORAGE_KEYS.SORT, state.sort);
      renderArticles();
    });

    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.search = e.target.value || '';
        if (searchClear) searchClear.classList.toggle('hidden', !state.search);
        renderArticles();
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.search) setSearchQuery('');
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        setSearchQuery('');
        if (searchInput) searchInput.focus();
      });
    }

    const scrapSearch = document.getElementById('scrap-search-input');
    const scrapClear = document.getElementById('scrap-search-clear');
    if (scrapSearch) {
      scrapSearch.addEventListener('input', (e) => {
        state.scrapSearch = e.target.value || '';
        if (scrapClear) scrapClear.classList.toggle('hidden', !state.scrapSearch);
        renderScrapLibrary();
      });
      scrapSearch.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.scrapSearch) setScrapSearchQuery('');
      });
    }
    if (scrapClear) {
      scrapClear.addEventListener('click', () => {
        setScrapSearchQuery('');
        if (scrapSearch) scrapSearch.focus();
      });
    }

    document.addEventListener('keydown', (e) => {
      const ae = document.activeElement;
      if (
        e.key === '/' &&
        ae !== searchInput &&
        ae !== scrapSearch &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((ae && ae.tagName) || '')
      ) {
        e.preventDefault();
        if (state.view === 'scraps' && scrapSearch) scrapSearch.focus();
        else if (searchInput) searchInput.focus();
      }
    });

    on('reset-filter-btn', 'click', resetAllFilters);
    on('inline-reset-btn', 'click', resetAllFilters);
    on('scrap-inline-reset-btn', 'click', resetScrapFilters);
    on('scrap-empty-action-btn', 'click', () => {
      if (state.scraps.length === 0) closeScrapLibrary();
      else resetScrapFilters();
    });
    on('retry-btn', 'click', () => fetchNews(state.activeDate === state.latestDate ? '' : state.activeDate));
    on('back-to-top', 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  document.addEventListener('DOMContentLoaded', async () => {
    initScraps();
    initTheme();
    initLang();
    initFilters();
    bindEvents();
    syncViewWithHash();
    await fetchArchiveIndex();
    await fetchNews(getRequestedDateFromUrl());
  });
})();
