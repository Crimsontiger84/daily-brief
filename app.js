/**
 * PM 인텔리전스 브리핑 — app.js
 * Calm SaaS Intelligence & Soft Layered Bento
 * SPEC.md 3장 및 5.3(언어 토글), 5.5(고정 요소 금지·캐시 무시), 5.6(4대 카테고리), 5.7(스크랩 보관함 전용 화면) 규격 준수
 * 바닐라 JS, 상대 경로 fetch('./data/news.json?t=...'), 모든 텍스트 textContent 바인딩, 정적 Tailwind 클래스만 사용
 */
(function () {
  'use strict';

  const STORAGE_KEYS = {
    THEME: 'daily_brief_theme',
    CATEGORY: 'daily_brief_category',
    SORT: 'daily_brief_sort',
    LANG: 'daily_brief_lang',
    SCRAPS: 'daily_brief_scraps'
  };

  const UI_TEXT = {
    ko: {
      docTitle: 'PM 데일리 인텔리전스 브리핑',
      headerBadge: '일일 프로덕트 전략 대시보드',
      headerTitle: 'PM 인텔리전스 브리핑',
      headerSubtitle: '골프·스포츠 테크, AI 에이전트, 한·미 거시경제, 과학·연구 핵심 동향과 제품 시사점',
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
      overviewAria: '오늘의 핵심 흐름 및 브리핑 지표',
      execSummaryHeading: '오늘의 핵심 흐름',
      execSummaryBadge: '4대 분야 종합 요약',
      catLegendLabel: '카테고리 구분:',
      legendGolf: '● Golf & Sports Tech (골프·스포츠)',
      legendAi: '◆ AI Agents & LLM (AI 에이전트)',
      legendMacro: '■ US-Korea Macro (한·미 거시경제)',
      legendSci: '▲ Science & Research (과학·연구)',
      metricTitleGolf: '● 골프·스포츠 · Golf',
      metricTitleAi: '◆ AI 에이전트 · AI',
      metricTitleMacro: '■ 한·미 거시경제 · Macro',
      metricTitleSci: '▲ 과학·연구 · Science',
      catLabels: {
        'Golf & Sports Tech': '골프·스포츠',
        'AI Agents & LLM': 'AI 에이전트',
        'US-Korea Macro Economy': '한·미 거시경제',
        'Science & Research': '과학·연구'
      },
      metricsHeading: '브리핑 지표 요약',
      statTotalLabel: '총 기사 수',
      statAvgLabel: '평균 중요도',
      ratioBarLabel: '분야별 기사 비중',
      ratioBarHint: '카드를 눌러 분야별 필터링',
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
      topStorySectionAria: '최고 중요도 핵심 기사',
      topStoryBadge: '최우선 주목 브리핑',
      topStoryHeading: '오늘 가장 중요도가 높은 핵심 기사',
      gridSectionAria: '전체 브리핑 기사 목록',
      gridHeadingDefault: '분야별 브리핑 피드',
      footerDisclaimerTitle: '출처 고지: 요약은 AI 생성, 원문 확인 필요',
      footerDisclaimerBody:
        '본 대시보드의 요약과 PM 시사점은 빠른 파악을 돕기 위해 AI로 작성되었습니다. 의사결정 시 반드시 각 기사의 원문 링크를 통해 정확한 사실과 수치를 확인하시기 바랍니다.',
      footerUpdatedPrefix: '생성 시각: ',
      backToTop: '↑ 맨 위로 이동',
      pmHeadingHero: 'PM 시사점 · 프로덕트 전략 인사이트',
      pmHeadingCard: 'PM 시사점',
      readOriginal: '원문 보기 ↗',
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
      scrapViewBadge: '개인 스크랩 아카이브',
      scrapViewHeading: '스크랩 보관함',
      scrapViewSubtitle:
        '스크랩한 기사를 저장한 날짜별로 최신순으로 모아 보며, JSON 백업 파일로 내보내거나 중복 없이 가져올 수 있습니다.',
      scrapFilterBarAria: '스크랩 보관함 필터 및 검색',
      scrapCategoryTabsAria: '보관함 카테고리 필터',
      scrapSearchPlaceholder: '보관함 내 제목, 요약, 태그 검색... (/ 키)',
      scrapSearchAria: '보관함 내 제목, 요약, 태그 검색',
      scrapSearchClearAria: '보관함 검색어 지우기',
      scrapInlineResetBtn: '보관함 필터 초기화 ↺',
      emptyScrapHeading: '아직 스크랩한 기사가 없습니다',
      emptyScrapDesc:
        '오늘의 브리핑에서 기사 카드 우측 상단의 스크랩 버튼을 눌러 보관함에 저장하거나, 백업 JSON 파일을 가져와 보세요.',
      emptyScrapBtn: '오늘의 브리핑으로 돌아가기',
      emptyScrapFilterHeading: '보관함에서 조건에 일치하는 기사가 없습니다',
      emptyScrapFilterDesc: '다른 카테고리를 선택하거나 보관함 검색어를 초기화해 보세요.',
      emptyScrapFilterBtn: '보관함 필터 초기화',
      savedDatePrefix: '스크랩 날짜 · '
    },
    en: {
      docTitle: 'Daily PM News Briefing',
      headerBadge: 'Daily Product Dashboard',
      headerTitle: 'Daily PM News Briefing',
      headerSubtitle: 'Key news and product tips in golf tech, AI agents, the US-Korea economy, and Science & Research',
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
      overviewAria: 'Daily summary and key stats',
      execSummaryHeading: 'Today at a Glance',
      execSummaryBadge: '4 Key Areas',
      catLegendLabel: 'Categories:',
      legendGolf: '● Golf & Sports Tech',
      legendAi: '◆ AI Agents & LLM',
      legendMacro: '■ US-Korea Macro',
      legendSci: '▲ Science & Research',
      metricTitleGolf: '● Golf & Sports',
      metricTitleAi: '◆ AI Agents',
      metricTitleMacro: '■ US-KR Macro',
      metricTitleSci: '▲ Science',
      catLabels: {
        'Golf & Sports Tech': 'Golf & Sports',
        'AI Agents & LLM': 'AI Agents',
        'US-Korea Macro Economy': 'US-KR Macro',
        'Science & Research': 'Science'
      },
      metricsHeading: 'Briefing Stats',
      statTotalLabel: 'Total Articles',
      statAvgLabel: 'Avg. Score',
      ratioBarLabel: 'Share by Category',
      ratioBarHint: 'Click a card to filter',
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
      topStorySectionAria: 'Top story',
      topStoryBadge: 'Top Pick',
      topStoryHeading: 'Most Important Story Today',
      gridSectionAria: 'Briefing article list',
      gridHeadingDefault: 'Briefing Feed',
      footerDisclaimerTitle: 'Note: Summaries are written by AI. Please check the original articles.',
      footerDisclaimerBody:
        'The summaries and PM insights on this page are generated by AI to help you read quickly. Before making business decisions, please open the original source links to check all facts and numbers.',
      footerUpdatedPrefix: 'Created at: ',
      backToTop: '↑ Back to top',
      pmHeadingHero: 'PM Insights · Product Strategy',
      pmHeadingCard: 'PM Insights',
      readOriginal: 'Read original ↗',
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
      scrapViewBadge: 'Personal Scrap Archive',
      scrapViewHeading: 'Scrap Library',
      scrapViewSubtitle:
        'Browse your saved articles grouped by the date they were saved (newest first), or export and import JSON backups without duplicates.',
      scrapFilterBarAria: 'Filter and search saved articles',
      scrapCategoryTabsAria: 'Scrap library category filter',
      scrapSearchPlaceholder: 'Search saved articles by title, summary, tags... (Press /)',
      scrapSearchAria: 'Search saved articles by title, summary, and tags',
      scrapSearchClearAria: 'Clear library search',
      scrapInlineResetBtn: 'Reset library filters ↺',
      emptyScrapHeading: 'No saved articles yet',
      emptyScrapDesc:
        "Click the Scrap button on any article card in Today's Briefing to save it here, or import a backup JSON file.",
      emptyScrapBtn: "Back to Today's Briefing",
      emptyScrapFilterHeading: 'No saved articles match your filter',
      emptyScrapFilterDesc: 'Try choosing another category or clearing your search in the library.',
      emptyScrapFilterBtn: 'Reset library filters',
      savedDatePrefix: 'Saved Date · '
    }
  };

  const HEADER_SCRAP_BTN_CLASSES = {
    inactive:
      'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-light dark:bg-surface-dark border border-slate-200/80 dark:border-slate-800 shadow-soft text-xs sm:text-sm font-semibold text-ink-primary dark:text-ink-darkPrimary hover:bg-surface-subtle dark:hover:bg-surface-darkSubtle transition-all duration-150 tabular-nums',
    active:
      'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-accent text-white dark:bg-accent-dark dark:text-canvas-dark border border-accent dark:border-accent-dark shadow-soft text-xs sm:text-sm font-bold hover:opacity-95 transition-all duration-150 tabular-nums',
    badgeInactive:
      'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold bg-accent-soft text-accent dark:bg-surface-darkSubtle dark:text-accent-dark tabular-nums',
    badgeActive:
      'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-xs font-bold bg-white/20 text-white dark:bg-canvas-dark/20 dark:text-canvas-dark tabular-nums'
  };

  const TAB_CLASSES = {
    inactive:
      'cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-slate-100 bg-surface-subtle dark:bg-slate-800 dark:bg-surface-darkSubtle text-slate-700 text-ink-body dark:text-slate-300 dark:text-ink-darkBody hover:bg-slate-200 dark:hover:bg-surface-darkMuted transition-all duration-150 tabular-nums',
    activeAll:
      'cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border bg-slate-900 bg-ink-primary text-white border-slate-900 border-ink-primary dark:bg-slate-50 dark:bg-ink-darkPrimary dark:text-slate-950 dark:text-canvas-dark dark:border-slate-50 dark:border-ink-darkPrimary shadow-sm transition-all duration-150 tabular-nums'
  };

  const SCRAP_TAB_CLASSES = {
    inactive:
      'scrap-cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-300 dark:border-slate-700 bg-slate-100 bg-surface-subtle dark:bg-slate-800 dark:bg-surface-darkSubtle text-slate-700 text-ink-body dark:text-slate-300 dark:text-ink-darkBody hover:bg-slate-200 dark:hover:bg-surface-darkMuted transition-all duration-150 tabular-nums',
    activeAll:
      'scrap-cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border bg-slate-900 bg-ink-primary text-white border-slate-900 border-ink-primary dark:bg-slate-50 dark:bg-ink-darkPrimary dark:text-slate-950 dark:text-canvas-dark dark:border-slate-50 dark:border-ink-darkPrimary shadow-sm transition-all duration-150 tabular-nums'
  };

  const CATEGORY_META = {
    'Golf & Sports Tech': {
      idPrefix: 'golf',
      symbol: '●',
      label: 'Golf & Sports Tech',
      koLabel: '골프·스포츠',
      enLabel: 'Golf & Sports',
      tabKoText: '● 골프·스포츠 (Golf)',
      tabEnText: '● Golf & Sports Tech',
      heroBadgeClass:
        'inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold border rounded-full bg-cat-golfBg text-cat-golfText border-cat-golfBorder dark:bg-cat-golfDarkBg/60 dark:text-cat-golfDarkText dark:border-cat-golfDarkBorder/50',
      cardBadgeClass:
        'inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border truncate rounded-full bg-cat-golfBg text-cat-golfText border-cat-golfBorder dark:bg-cat-golfDarkBg/60 dark:text-cat-golfDarkText dark:border-cat-golfDarkBorder/50',
      activeTabClass:
        'cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 tabular-nums bg-emerald-800 bg-cat-golfText text-white border-emerald-800 border-cat-golfText dark:bg-emerald-500 dark:bg-cat-golfAccent dark:text-slate-950 dark:text-canvas-dark dark:border-emerald-500 dark:border-cat-golfAccent shadow-sm',
      activeScrapTabClass:
        'scrap-cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 tabular-nums bg-emerald-800 bg-cat-golfText text-white border-emerald-800 border-cat-golfText dark:bg-emerald-500 dark:bg-cat-golfAccent dark:text-slate-950 dark:text-canvas-dark dark:border-emerald-500 dark:border-cat-golfAccent shadow-sm',
      pmBoxClass:
        'rounded-xl p-4 border bg-cat-golfBg/45 dark:bg-cat-golfDarkBg/25 border-cat-golfBorder/80 dark:border-cat-golfDarkBorder/40',
      pmDotClass: 'w-2 h-2 rounded-full bg-cat-golfAccent',
      pmLabelClass: 'text-xs font-bold text-cat-golfText dark:text-cat-golfDarkText'
    },
    'AI Agents & LLM': {
      idPrefix: 'ai',
      symbol: '◆',
      label: 'AI Agents & LLM',
      koLabel: 'AI 에이전트',
      enLabel: 'AI Agents',
      tabKoText: '◆ AI 에이전트 (AI)',
      tabEnText: '◆ AI Agents & LLM',
      heroBadgeClass:
        'inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold border rounded-lg bg-cat-aiBg text-cat-aiText border-cat-aiBorder dark:bg-cat-aiDarkBg/60 dark:text-cat-aiDarkText dark:border-cat-aiDarkBorder/50',
      cardBadgeClass:
        'inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border truncate rounded-lg bg-cat-aiBg text-cat-aiText border-cat-aiBorder dark:bg-cat-aiDarkBg/60 dark:text-cat-aiDarkText dark:border-cat-aiDarkBorder/50',
      activeTabClass:
        'cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 tabular-nums bg-indigo-800 bg-cat-aiText text-white border-indigo-800 border-cat-aiText dark:bg-indigo-400 dark:text-slate-950 dark:text-canvas-dark dark:border-indigo-400 shadow-sm',
      activeScrapTabClass:
        'scrap-cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 tabular-nums bg-indigo-800 bg-cat-aiText text-white border-indigo-800 border-cat-aiText dark:bg-indigo-400 dark:text-slate-950 dark:text-canvas-dark dark:border-indigo-400 shadow-sm',
      pmBoxClass:
        'rounded-xl p-4 border bg-cat-aiBg/45 dark:bg-cat-aiDarkBg/25 border-cat-aiBorder/80 dark:border-cat-aiDarkBorder/40',
      pmDotClass: 'w-2 h-2 rounded-full bg-cat-aiAccent',
      pmLabelClass: 'text-xs font-bold text-cat-aiText dark:text-cat-aiDarkText'
    },
    'US-Korea Macro Economy': {
      idPrefix: 'macro',
      symbol: '■',
      label: 'US-Korea Macro Economy',
      koLabel: '한·미 거시경제',
      enLabel: 'US-KR Macro',
      tabKoText: '■ 한·미 거시경제 (Macro)',
      tabEnText: '■ US-Korea Macro Economy',
      heroBadgeClass:
        'inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold border rounded-md bg-cat-macroBg text-cat-macroText border-cat-macroBorder dark:bg-cat-macroDarkBg/60 dark:text-cat-macroDarkText dark:border-cat-macroDarkBorder/50',
      cardBadgeClass:
        'inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border truncate rounded-md bg-cat-macroBg text-cat-macroText border-cat-macroBorder dark:bg-cat-macroDarkBg/60 dark:text-cat-macroDarkText dark:border-cat-macroDarkBorder/50',
      activeTabClass:
        'cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 tabular-nums bg-amber-800 bg-cat-macroText text-white border-amber-800 border-cat-macroText dark:bg-amber-500 dark:bg-cat-macroAccent dark:text-slate-950 dark:text-canvas-dark dark:border-amber-500 dark:border-cat-macroAccent shadow-sm',
      activeScrapTabClass:
        'scrap-cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 tabular-nums bg-amber-800 bg-cat-macroText text-white border-amber-800 border-cat-macroText dark:bg-amber-500 dark:bg-cat-macroAccent dark:text-slate-950 dark:text-canvas-dark dark:border-amber-500 dark:border-cat-macroAccent shadow-sm',
      pmBoxClass:
        'rounded-xl p-4 border bg-cat-macroBg/55 dark:bg-cat-macroDarkBg/25 border-cat-macroBorder/80 dark:border-cat-macroDarkBorder/40',
      pmDotClass: 'w-2 h-2 rounded-full bg-cat-macroAccent',
      pmLabelClass: 'text-xs font-bold text-cat-macroText dark:text-cat-macroDarkText'
    },
    'Science & Research': {
      idPrefix: 'sci',
      symbol: '▲',
      label: 'Science & Research',
      koLabel: '과학·연구',
      enLabel: 'Science',
      tabKoText: '▲ 과학·연구 (Science)',
      tabEnText: '▲ Science & Research',
      heroBadgeClass:
        'inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold border rounded-xl bg-cat-sciBg text-cat-sciText border-cat-sciBorder dark:bg-cat-sciDarkBg/60 dark:text-cat-sciDarkText dark:border-cat-sciDarkBorder/50',
      cardBadgeClass:
        'inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border truncate rounded-xl bg-cat-sciBg text-cat-sciText border-cat-sciBorder dark:bg-cat-sciDarkBg/60 dark:text-cat-sciDarkText dark:border-cat-sciDarkBorder/50',
      activeTabClass:
        'cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 tabular-nums bg-rose-800 bg-cat-sciText text-white border-rose-800 border-cat-sciText dark:bg-rose-400 dark:text-slate-950 dark:text-canvas-dark dark:border-rose-400 shadow-sm',
      activeScrapTabClass:
        'scrap-cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all duration-150 tabular-nums bg-rose-800 bg-cat-sciText text-white border-rose-800 border-cat-sciText dark:bg-rose-400 dark:text-slate-950 dark:text-canvas-dark dark:border-rose-400 shadow-sm',
      pmBoxClass:
        'rounded-xl p-4 border bg-cat-sciBg/50 dark:bg-cat-sciDarkBg/25 border-cat-sciBorder/80 dark:border-cat-sciDarkBorder/40',
      pmDotClass: 'w-2 h-2 rounded-full bg-cat-sciAccent',
      pmLabelClass: 'text-xs font-bold text-cat-sciText dark:text-cat-sciDarkText'
    }
  };

  const CATEGORY_BY_PREFIX = {
    golf: 'Golf & Sports Tech',
    ai: 'AI Agents & LLM',
    macro: 'US-Korea Macro Economy',
    sci: 'Science & Research'
  };

  const DEFAULT_CAT_META = {
    idPrefix: 'other',
    symbol: '•',
    label: '',
    koLabel: '',
    enLabel: '',
    tabKoText: '',
    tabEnText: '',
    heroBadgeClass:
      'inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold border rounded-full bg-surface-subtle text-ink-primary border-slate-200 dark:bg-surface-darkSubtle dark:text-ink-darkPrimary dark:border-slate-700',
    cardBadgeClass:
      'inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold border truncate rounded-full bg-surface-subtle text-ink-primary border-slate-200 dark:bg-surface-darkSubtle dark:text-ink-darkPrimary dark:border-slate-700',
    activeTabClass:
      'cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border bg-slate-900 bg-ink-primary text-white border-slate-900 border-ink-primary dark:bg-slate-50 dark:bg-ink-darkPrimary dark:text-slate-950 dark:text-canvas-dark dark:border-slate-50 dark:border-ink-darkPrimary shadow-sm transition-all duration-150 tabular-nums',
    activeScrapTabClass:
      'scrap-cat-tab px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-bold border bg-slate-900 bg-ink-primary text-white border-slate-900 border-ink-primary dark:bg-slate-50 dark:bg-ink-darkPrimary dark:text-slate-950 dark:text-canvas-dark dark:border-slate-50 dark:border-ink-darkPrimary shadow-sm transition-all duration-150 tabular-nums',
    pmBoxClass:
      'rounded-xl p-4 border bg-surface-subtle dark:bg-surface-darkSubtle border-slate-200 dark:border-slate-700',
    pmDotClass: 'w-2 h-2 rounded-full bg-accent dark:bg-accent-dark',
    pmLabelClass: 'text-xs font-bold text-accent dark:text-accent-dark'
  };

  function inferCategoryFromId(idStr) {
    if (typeof idStr !== 'string') return '';
    const match =
      idStr.match(/^\d{4}-\d{2}-\d{2}-(golf|ai|macro|sci)-\d+/i) ||
      idStr.match(/(?:^|[-_])(golf|ai|macro|sci)(?:[-_]|$)/i);
    if (!match) return '';
    const prefix = match[1].toLowerCase();
    return CATEGORY_BY_PREFIX[prefix] || '';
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
    const fallbackLabel = safeName || (state.lang === 'en' ? 'Other' : '기타');
    return {
      ...DEFAULT_CAT_META,
      label: fallbackLabel,
      koLabel: fallbackLabel,
      enLabel: fallbackLabel,
      tabKoText: `${DEFAULT_CAT_META.symbol} ${fallbackLabel}`,
      tabEnText: `${DEFAULT_CAT_META.symbol} ${fallbackLabel}`
    };
  }

  function formatCategoryBadgeText(catMeta) {
    if (!catMeta) return '';
    if (
      state.lang === 'ko' &&
      catMeta.koLabel &&
      catMeta.koLabel !== catMeta.label
    ) {
      return `${catMeta.symbol} ${catMeta.label} · ${catMeta.koLabel}`;
    }
    return `${catMeta.symbol} ${catMeta.label}`;
  }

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
    backupNotice: null
  };

  function t() {
    return state.lang === 'en' ? UI_TEXT.en : UI_TEXT.ko;
  }

  function pickArticleField(enValue, koValue) {
    if (state.lang === 'en') {
      const cleanEn = typeof enValue === 'string' ? enValue.trim() : '';
      if (cleanEn.length > 0) {
        return cleanEn;
      }
    }
    const cleanKo = typeof koValue === 'string' ? koValue.trim() : '';
    if (cleanKo.length > 0) {
      return cleanKo;
    }
    return typeof enValue === 'string' ? enValue.trim() : '';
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
      // localStorage 접근 불가 시에도 화면 정상 동작 보장 (SPEC.md 3.5 & 5.7)
    }
  }

  function formatTodayDate(dateObj) {
    if (state.lang === 'en') {
      const daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mName = monthsEn[dateObj.getMonth()];
      const d = dateObj.getDate();
      const y = dateObj.getFullYear();
      const dayName = daysEn[dateObj.getDay()];
      return `${mName} ${d}, ${y} (${dayName})`;
    }
    const daysKo = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    const y = dateObj.getFullYear();
    const m = dateObj.getMonth() + 1;
    const d = dateObj.getDate();
    const dayName = daysKo[dateObj.getDay()];
    return `${y}년 ${m}월 ${d}일 (${dayName})`;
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
    const rawTs = String(
      entry.scrapped_at || entry.saved_at || entry.scrappedAt || entry.savedAt || ''
    ).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(rawTs)) {
      return rawTs;
    }
    if (rawTs) {
      const parsed = new Date(rawTs);
      if (!Number.isNaN(parsed.getTime())) {
        const y = parsed.getFullYear();
        const m = String(parsed.getMonth() + 1).padStart(2, '0');
        const d = String(parsed.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
      }
      const prefixMatch = rawTs.match(/^(\d{4}-\d{2}-\d{2})/);
      if (prefixMatch) {
        return prefixMatch[1];
      }
    }
    if (
      typeof entry.published_date === 'string' &&
      /^\d{4}-\d{2}-\d{2}/.test(entry.published_date)
    ) {
      return entry.published_date.slice(0, 10);
    }
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatSavedDateGroupHeading(dateKey) {
    const match = String(dateKey || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return String(dateKey || '');
    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    const dateObj = new Date(y, m - 1, d);
    if (Number.isNaN(dateObj.getTime())) return String(dateKey);

    if (state.lang === 'en') {
      const daysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const dayName = daysEn[dateObj.getDay()];
      const monthName = monthsEn[dateObj.getMonth()];
      return `${monthName} ${d}, ${y} (${dayName}) · ${dateKey}`;
    }
    const daysKo = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
    const dayName = daysKo[dateObj.getDay()];
    return `${y}년 ${m}월 ${d}일 (${dayName}) · ${dateKey}`;
  }

  function normalizeScrapEntry(raw, indexFallback) {
    if (!raw || typeof raw !== 'object') return null;
    const baseArticle =
      raw.article && typeof raw.article === 'object' ? raw.article : raw;
    const id = String(
      baseArticle.id || raw.id || baseArticle.source_url || baseArticle.original_title || ''
    ).trim();
    if (!id) return null;

    const scrappedAt = String(
      raw.scrapped_at ||
        raw.saved_at ||
        raw.scrappedAt ||
        raw.savedAt ||
        baseArticle.scrapped_at ||
        baseArticle.saved_at ||
        new Date().toISOString()
    );
    const parsedMs = new Date(scrappedAt).getTime();
    const scrappedOrder =
      typeof raw.scrapped_order === 'number' && Number.isFinite(raw.scrapped_order)
        ? raw.scrapped_order
        : Number.isFinite(parsedMs)
        ? parsedMs
        : Date.now() - (indexFallback || 0);

    const resolvedCategory =
      resolveArticleCategory(baseArticle) || resolveArticleCategory(raw);

    const cleanArticle = {
      id,
      category: resolvedCategory,
      importance_score: Number(baseArticle.importance_score) || 0,
      published_date: baseArticle.published_date || '',
      source_name: baseArticle.source_name || '',
      source_url: baseArticle.source_url || '#',
      original_title: baseArticle.original_title || '',
      korean_title: baseArticle.korean_title || '',
      summary: baseArticle.summary || '',
      pm_insights: baseArticle.pm_insights || '',
      english_title: baseArticle.english_title || '',
      summary_en: baseArticle.summary_en || '',
      pm_insights_en: baseArticle.pm_insights_en || '',
      tags: Array.isArray(baseArticle.tags) ? baseArticle.tags.slice() : []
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
      const dateA = getSavedDateKey(a);
      const dateB = getSavedDateKey(b);
      if (dateA !== dateB) {
        return dateB.localeCompare(dateA);
      }
      const orderDiff = (Number(b.scrapped_order) || 0) - (Number(a.scrapped_order) || 0);
      if (orderDiff !== 0) return orderDiff;
      const msA = new Date(a.scrapped_at || 0).getTime() || 0;
      const msB = new Date(b.scrapped_at || 0).getTime() || 0;
      return msB - msA;
    });
  }

  function extractScrapArrayFromParsed(parsed) {
    if (Array.isArray(parsed)) return parsed;
    if (!parsed || typeof parsed !== 'object') return [];
    if (Array.isArray(parsed.scraps)) return parsed.scraps;
    if (Array.isArray(parsed.articles)) return parsed.articles;
    if (Array.isArray(parsed.items)) return parsed.items;
    return Object.values(parsed);
  }

  function initScraps() {
    const rawJson = getStorage(STORAGE_KEYS.SCRAPS, null);
    if (!rawJson) {
      state.scraps = [];
      return;
    }
    try {
      const parsed = JSON.parse(rawJson);
      const list = extractScrapArrayFromParsed(parsed);
      const seenIds = new Set();
      const normalized = [];
      list.forEach((item, idx) => {
        const entry = normalizeScrapEntry(item, idx);
        if (entry && !seenIds.has(entry.id)) {
          seenIds.add(entry.id);
          normalized.push(entry);
        }
      });
      sortScrapsNewestFirst(normalized);
      state.scraps = normalized;
    } catch (_) {
      state.scraps = [];
    }
  }

  function saveScraps() {
    setStorage(STORAGE_KEYS.SCRAPS, JSON.stringify(state.scraps));
  }

  function enrichScrapsWithFetchedArticles(fetchedArticles) {
    if (!Array.isArray(fetchedArticles) || state.scraps.length === 0) return;
    const byId = new Map();
    fetchedArticles.forEach((art) => {
      if (art && art.id) {
        byId.set(String(art.id), art);
      }
    });

    let updated = false;
    state.scraps = state.scraps.map((entry) => {
      const fresh = byId.get(String(entry.id));
      if (!fresh) return entry;
      const merged = normalizeScrapEntry(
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
      );
      updated = true;
      return merged || entry;
    });

    if (updated) {
      saveScraps();
    }
  }

  function getScrapEntry(articleId) {
    if (!articleId) return null;
    return state.scraps.find((item) => item.id === String(articleId)) || null;
  }

  function isScrapped(articleId) {
    return Boolean(getScrapEntry(articleId));
  }

  function updateScrapCountUI() {
    const count = state.scraps.length;
    setTextById('scrap-library-count', String(count));
    setTextById(
      'scrap-view-total-badge',
      state.lang === 'en'
        ? `${count} ${count === 1 ? 'article' : 'articles'} saved`
        : `총 ${count}건 보관 중`
    );

    const headerBtn = document.getElementById('scrap-library-btn');
    const countBadge = document.getElementById('scrap-library-count');
    const isScrapView = state.view === 'scraps';
    if (headerBtn) {
      headerBtn.setAttribute('aria-pressed', isScrapView ? 'true' : 'false');
      headerBtn.className = isScrapView
        ? HEADER_SCRAP_BTN_CLASSES.active
        : HEADER_SCRAP_BTN_CLASSES.inactive;
    }
    if (countBadge) {
      countBadge.className = isScrapView
        ? HEADER_SCRAP_BTN_CLASSES.badgeActive
        : HEADER_SCRAP_BTN_CLASSES.badgeInactive;
    }
  }

  function toggleScrap(article) {
    if (!article) return;
    const articleId = String(
      article.id || article.source_url || article.original_title || ''
    ).trim();
    if (!articleId) return;

    if (isScrapped(articleId)) {
      state.scraps = state.scraps.filter((item) => item.id !== articleId);
    } else {
      const nowIso = new Date().toISOString();
      const topOrder = state.scraps.reduce(
        (max, item) => Math.max(max, Number(item.scrapped_order) || 0),
        Date.now()
      );
      const newEntry = normalizeScrapEntry(
        {
          ...article,
          id: articleId,
          scrapped_at: nowIso,
          scrapped_order: topOrder + 1
        },
        0
      );
      if (newEntry) {
        state.scraps.unshift(newEntry);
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
    const noticeEl = document.getElementById('scrap-backup-notice');
    if (!noticeEl) return;
    if (!state.backupNotice) {
      noticeEl.classList.add('hidden');
      noticeEl.textContent = '';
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
    } else if (info.type === 'error') {
      msg =
        state.lang === 'en'
          ? 'Could not import file. Please choose a valid scrap JSON file.'
          : '파일을 가져오지 못했습니다. 유효한 스크랩 JSON 파일인지 확인해 주세요.';
    }

    noticeEl.textContent = msg;
    noticeEl.classList.remove('hidden');
  }

  function exportScrapsJson() {
    const jsonStr = JSON.stringify(state.scraps, null, 2);
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const filename = `daily_brief_scraps_${y}-${m}-${d}.json`;

    try {
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 200);
    } catch (_) {
      // 다운로드 API가 제한된 환경에서도 예외 없이 동작
    }

    state.backupNotice = {
      type: 'exported',
      total: state.scraps.length
    };
    renderBackupNotice();
  }

  function mergeImportedScraps(rawInput) {
    let parsed = rawInput;
    if (typeof rawInput === 'string') {
      parsed = JSON.parse(rawInput);
    }
    const candidateList = extractScrapArrayFromParsed(parsed);
    if (!Array.isArray(candidateList)) {
      throw new Error('Invalid JSON structure');
    }

    const existingById = new Map();
    const existingByUrl = new Map();
    state.scraps.forEach((entry) => {
      existingById.set(entry.id, entry);
      if (entry.source_url && entry.source_url !== '#') {
        existingByUrl.set(entry.source_url, entry);
      }
    });

    let addedCount = 0;
    let skippedCount = 0;

    candidateList.forEach((rawItem, idx) => {
      const normalized = normalizeScrapEntry(rawItem, idx);
      if (!normalized) return;

      const hasSameId = existingById.has(normalized.id);
      const hasSameUrl =
        normalized.source_url &&
        normalized.source_url !== '#' &&
        existingByUrl.has(normalized.source_url);

      if (hasSameId || hasSameUrl) {
        skippedCount += 1;
        const target = hasSameId
          ? existingById.get(normalized.id)
          : existingByUrl.get(normalized.source_url);
        if (target) {
          if (!target.english_title && normalized.english_title) {
            target.english_title = normalized.english_title;
          }
          if (!target.summary_en && normalized.summary_en) {
            target.summary_en = normalized.summary_en;
          }
          if (!target.pm_insights_en && normalized.pm_insights_en) {
            target.pm_insights_en = normalized.pm_insights_en;
          }
        }
        return;
      }

      state.scraps.push(normalized);
      existingById.set(normalized.id, normalized);
      if (normalized.source_url && normalized.source_url !== '#') {
        existingByUrl.set(normalized.source_url, normalized);
      }
      addedCount += 1;
    });

    sortScrapsNewestFirst(state.scraps);
    saveScraps();
    enrichScrapsWithFetchedArticles(state.articles);

    state.backupNotice = {
      type: 'imported',
      added: addedCount,
      skipped: skippedCount,
      total: state.scraps.length
    };

    updateScrapCountUI();
    updateCategoryTabsUI();
    updateScrapCategoryTabsUI();
    renderArticles();
    renderScrapLibrary();
    renderBackupNotice();
  }

  function handleImportFileChange(event) {
    const input = event && event.target;
    const file = input && input.files && input.files[0];
    if (!file) return;

    const onLoadedText = (text) => {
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
      file
        .text()
        .then(onLoadedText)
        .catch(() => {
          state.backupNotice = { type: 'error' };
          renderBackupNotice();
          input.value = '';
        });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      onLoadedText(String((e && e.target && e.target.result) || ''));
    };
    reader.onerror = () => {
      state.backupNotice = { type: 'error' };
      renderBackupNotice();
      input.value = '';
    };
    reader.readAsText(file, 'utf-8');
  }

  function isScrapHash() {
    const hash = (window.location.hash || '').trim().toLowerCase();
    return hash === '#scraps';
  }

  function setView(nextView) {
    const targetView = nextView === 'scraps' ? 'scraps' : 'briefing';
    state.view = targetView;

    const overviewSection = document.getElementById('overview-section');
    const filterBar = document.getElementById('filter-bar');
    const mainContent = document.getElementById('main-content');
    const scrapLibraryView = document.getElementById('scrap-library-view');

    if (targetView === 'scraps') {
      if (overviewSection) overviewSection.classList.add('hidden');
      if (filterBar) filterBar.classList.add('hidden');
      if (mainContent) mainContent.classList.add('hidden');
      if (scrapLibraryView) scrapLibraryView.classList.remove('hidden');
      updateScrapCountUI();
      updateScrapCategoryTabsUI();
      renderScrapLibrary();
    } else {
      if (scrapLibraryView) scrapLibraryView.classList.add('hidden');
      if (overviewSection) overviewSection.classList.remove('hidden');
      if (filterBar) filterBar.classList.remove('hidden');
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
    if (!isScrapHash()) {
      window.location.hash = '#scraps';
    }
    setView('scraps');
  }

  function closeScrapLibrary() {
    if (isScrapHash()) {
      window.location.hash = '';
    }
    setView('briefing');
  }

  function initLang() {
    const saved = getStorage(STORAGE_KEYS.LANG, 'ko');
    state.lang = saved === 'en' ? 'en' : 'ko';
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

  function setTextById(id, text) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = text;
    }
  }

  function setAttrById(id, attr, value) {
    const el = document.getElementById(id);
    if (el) {
      el.setAttribute(attr, value);
    }
  }

  function applyLanguageUI() {
    const strings = t();
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'ko';
    document.title = strings.docTitle;

    setTextById('header-badge-text', strings.headerBadge);
    setTextById('header-title', strings.headerTitle);
    setTextById('header-subtitle', strings.headerSubtitle);
    setTextById('today-label', strings.todayLabel);
    setTextById('today-date', formatTodayDate(new Date()));

    const formattedUpdated = formatTimestamp(state.updatedAt);
    setTextById('last-updated', `${strings.lastUpdatedPrefix}${formattedUpdated}`);
    setTextById('footer-updated-at', `${strings.footerUpdatedPrefix}${formattedUpdated}`);

    setTextById('scrap-library-btn-label', strings.headerScrapBtnLabel);
    setAttrById('scrap-library-btn', 'aria-label', strings.headerScrapBtnAria);
    updateScrapCountUI();

    const langToggle = document.getElementById('lang-toggle');
    const langOptKo = document.getElementById('lang-opt-ko');
    const langOptEn = document.getElementById('lang-opt-en');
    if (langToggle) {
      langToggle.setAttribute('aria-label', strings.langToggleAria);
      langToggle.setAttribute('aria-pressed', state.lang === 'en' ? 'true' : 'false');
    }
    if (langOptKo) {
      langOptKo.textContent = strings.langKoLabel;
      langOptKo.className =
        state.lang === 'ko'
          ? 'font-bold text-accent dark:text-accent-dark'
          : 'font-medium text-ink-muted dark:text-ink-darkMuted';
    }
    if (langOptEn) {
      langOptEn.textContent = strings.langEnLabel;
      langOptEn.className =
        state.lang === 'en'
          ? 'font-bold text-accent dark:text-accent-dark'
          : 'font-medium text-ink-muted dark:text-ink-darkMuted';
    }

    setAttrById('overview-section', 'aria-label', strings.overviewAria);
    setTextById('exec-summary-heading', strings.execSummaryHeading);
    setTextById('exec-summary-badge', strings.execSummaryBadge);
    setTextById('cat-legend-label', strings.catLegendLabel);
    setTextById('legend-golf', strings.legendGolf);
    setTextById('legend-ai', strings.legendAi);
    setTextById('legend-macro', strings.legendMacro);
    setTextById('legend-sci', strings.legendSci);
    setTextById('metric-title-golf', strings.metricTitleGolf);
    setTextById('metric-title-ai', strings.metricTitleAi);
    setTextById('metric-title-macro', strings.metricTitleMacro);
    setTextById('metric-title-sci', strings.metricTitleSci);
    setTextById('metrics-heading', strings.metricsHeading);
    setTextById('stat-total-label', strings.statTotalLabel);
    setTextById('stat-avg-label', strings.statAvgLabel);
    setTextById('ratio-bar-label', strings.ratioBarLabel);
    setTextById('ratio-bar-hint', strings.ratioBarHint);

    setAttrById('filter-bar', 'aria-label', strings.filterBarAria);
    setAttrById('category-tabs', 'aria-label', strings.categoryTabsAria);
    setTextById('sort-label', strings.sortLabel);
    setAttrById('sort-select', 'aria-label', strings.sortSelectAria);
    setTextById('sort-opt-importance', strings.sortImportance);
    setTextById('sort-opt-latest', strings.sortLatest);

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.placeholder = strings.searchPlaceholder;
      searchInput.setAttribute('aria-label', strings.searchAria);
    }
    setAttrById('search-clear', 'aria-label', strings.searchClearAria);
    setTextById('inline-reset-btn', strings.inlineResetBtn);

    // 스크랩 보관함 다국어 반영 (SPEC.md 5.3 & 5.7)
    setAttrById('scrap-library-view', 'aria-label', strings.scrapViewAria);
    setTextById('back-to-briefing-label', strings.backToBriefingLabel);
    setTextById('scrap-export-label', strings.scrapExportLabel);
    setAttrById('scrap-export-btn', 'aria-label', strings.scrapExportAria);
    setTextById('scrap-import-label', strings.scrapImportLabel);
    setAttrById('scrap-import-btn', 'aria-label', strings.scrapImportAria);
    setAttrById('scrap-import-input', 'aria-label', strings.scrapImportAria);
    setTextById('scrap-view-badge', strings.scrapViewBadge);
    setTextById('scrap-view-heading', strings.scrapViewHeading);
    setTextById('scrap-view-subtitle', strings.scrapViewSubtitle);
    setAttrById('scrap-filter-bar', 'aria-label', strings.scrapFilterBarAria);
    setAttrById('scrap-category-tabs', 'aria-label', strings.scrapCategoryTabsAria);

    const scrapSearchInput = document.getElementById('scrap-search-input');
    if (scrapSearchInput) {
      scrapSearchInput.placeholder = strings.scrapSearchPlaceholder;
      scrapSearchInput.setAttribute('aria-label', strings.scrapSearchAria);
    }
    setAttrById('scrap-search-clear', 'aria-label', strings.scrapSearchClearAria);
    setTextById('scrap-inline-reset-btn', strings.scrapInlineResetBtn);

    setAttrById('loading-skeleton', 'aria-label', strings.loadingAria);
    setTextById('error-heading', strings.errorHeading);
    if (state.lastError) {
      setTextById(
        'error-message',
        state.lang === 'en'
          ? `Could not load ./data/news.json (${state.lastError}).`
          : `데이터(./data/news.json)를 불러오지 못했습니다 (${state.lastError}).`
      );
    } else {
      setTextById('error-message', strings.errorDefaultMsg);
    }
    setTextById('retry-btn', strings.retryBtn);

    setAttrById('top-story-section', 'aria-label', strings.topStorySectionAria);
    setTextById('top-story-badge', strings.topStoryBadge);
    setTextById('top-story-heading', strings.topStoryHeading);
    setAttrById('articles-grid-section', 'aria-label', strings.gridSectionAria);
    setTextById('grid-section-heading', strings.gridHeadingDefault);

    setTextById('footer-disclaimer-title', strings.footerDisclaimerTitle);
    setTextById('footer-disclaimer-body', strings.footerDisclaimerBody);
    setTextById('back-to-top', strings.backToTop);

    const execText = document.getElementById('exec-summary-text');
    if (execText && state.hasLoadedData) {
      execText.textContent = pickArticleField(
        state.executiveSummaryEn,
        state.executiveSummary
      );
    }

    applyTheme();
  }

  function initTheme() {
    const saved = getStorage(STORAGE_KEYS.THEME, null);
    if (saved === 'dark') {
      state.darkMode = true;
    } else if (saved === 'light') {
      state.darkMode = false;
    } else {
      state.darkMode =
        Boolean(window.matchMedia) &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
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
      } catch (_) {
        // 구형 브라우저 호환
      }
    }
  }

  function applyTheme() {
    const root = document.documentElement;
    const icon = document.getElementById('theme-icon');
    const label = document.getElementById('theme-label');
    const toggleBtn = document.getElementById('theme-toggle');
    const strings = t();

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-label', strings.themeToggleAria);
    }

    if (state.darkMode) {
      root.classList.add('dark');
      if (icon) icon.textContent = '☀';
      if (label) label.textContent = strings.lightMode;
      if (toggleBtn) toggleBtn.setAttribute('aria-pressed', 'true');
    } else {
      root.classList.remove('dark');
      if (icon) icon.textContent = '☾';
      if (label) label.textContent = strings.darkMode;
      if (toggleBtn) toggleBtn.setAttribute('aria-pressed', 'false');
    }
  }

  function toggleTheme() {
    state.darkMode = !state.darkMode;
    setStorage(STORAGE_KEYS.THEME, state.darkMode ? 'dark' : 'light');
    applyTheme();
  }

  function initFilters() {
    const validCategories = [
      'all',
      'Golf & Sports Tech',
      'AI Agents & LLM',
      'US-Korea Macro Economy',
      'Science & Research'
    ];
    const savedCat = getStorage(STORAGE_KEYS.CATEGORY, 'all');
    state.category = validCategories.includes(savedCat) ? savedCat : 'all';

    const savedSort = getStorage(STORAGE_KEYS.SORT, 'importance');
    state.sort = savedSort === 'latest' ? 'latest' : 'importance';

    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.value = state.sort;
    }
    updateCategoryTabsUI();
    updateScrapCategoryTabsUI();
  }

  function updateCategoryTabsUI() {
    const tabs = document.querySelectorAll('.cat-tab');
    const strings = t();
    const counts = {
      all: state.articles.length,
      'Golf & Sports Tech': state.articles.filter(
        (a) => resolveArticleCategory(a) === 'Golf & Sports Tech'
      ).length,
      'AI Agents & LLM': state.articles.filter(
        (a) => resolveArticleCategory(a) === 'AI Agents & LLM'
      ).length,
      'US-Korea Macro Economy': state.articles.filter(
        (a) => resolveArticleCategory(a) === 'US-Korea Macro Economy'
      ).length,
      'Science & Research': state.articles.filter(
        (a) => resolveArticleCategory(a) === 'Science & Research'
      ).length
    };

    tabs.forEach((tab) => {
      const cat = tab.getAttribute('data-category') || 'all';
      const active = cat === state.category;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');

      const hasKnownMeta = Object.prototype.hasOwnProperty.call(CATEGORY_META, cat);
      const meta = hasKnownMeta ? CATEGORY_META[cat] : null;
      const countSuffix =
        state.hasLoadedData || state.articles.length > 0 ? ` ${counts[cat] ?? 0}` : '';

      if (cat === 'all') {
        tab.textContent = `${strings.tabAll}${countSuffix}`;
      } else if (meta) {
        const baseText = state.lang === 'en' ? meta.tabEnText : meta.tabKoText;
        tab.textContent = `${baseText}${countSuffix}`;
      }

      if (active) {
        if (cat === 'all') {
          tab.className = TAB_CLASSES.activeAll;
        } else if (meta) {
          tab.className = meta.activeTabClass;
        } else {
          tab.className = DEFAULT_CAT_META.activeTabClass;
        }
      } else {
        tab.className = TAB_CLASSES.inactive;
      }
    });

    const metricBtns = document.querySelectorAll('.metric-cat-btn');
    metricBtns.forEach((btn) => {
      const cat = btn.getAttribute('data-metric-category');
      const isSelected = state.category === cat;
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      if (isSelected) {
        btn.classList.add('ring-2', 'ring-accent', 'dark:ring-accent-dark');
      } else {
        btn.classList.remove('ring-2', 'ring-accent', 'dark:ring-accent-dark');
      }
    });
  }

  function updateScrapCategoryTabsUI() {
    const tabs = document.querySelectorAll('.scrap-cat-tab');
    const strings = t();
    const counts = {
      all: state.scraps.length,
      'Golf & Sports Tech': state.scraps.filter(
        (a) => resolveArticleCategory(a) === 'Golf & Sports Tech'
      ).length,
      'AI Agents & LLM': state.scraps.filter(
        (a) => resolveArticleCategory(a) === 'AI Agents & LLM'
      ).length,
      'US-Korea Macro Economy': state.scraps.filter(
        (a) => resolveArticleCategory(a) === 'US-Korea Macro Economy'
      ).length,
      'Science & Research': state.scraps.filter(
        (a) => resolveArticleCategory(a) === 'Science & Research'
      ).length
    };

    tabs.forEach((tab) => {
      const cat = tab.getAttribute('data-scrap-category') || 'all';
      const active = cat === state.scrapCategory;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');

      const hasKnownMeta = Object.prototype.hasOwnProperty.call(CATEGORY_META, cat);
      const meta = hasKnownMeta ? CATEGORY_META[cat] : null;
      const countVal = counts[cat] ?? 0;

      if (cat === 'all') {
        tab.textContent = `${strings.tabAll} ${countVal}`;
      } else if (meta) {
        const baseText = state.lang === 'en' ? meta.tabEnText : meta.tabKoText;
        tab.textContent = `${baseText} ${countVal}`;
      }

      if (active) {
        if (cat === 'all') {
          tab.className = SCRAP_TAB_CLASSES.activeAll;
        } else if (meta) {
          tab.className = meta.activeScrapTabClass;
        } else {
          tab.className = DEFAULT_CAT_META.activeScrapTabClass;
        }
      } else {
        tab.className = SCRAP_TAB_CLASSES.inactive;
      }
    });
  }

  function renderMetrics(articles) {
    const list = Array.isArray(articles) ? articles : [];
    const total = list.length;
    const golf = list.filter((a) => resolveArticleCategory(a) === 'Golf & Sports Tech').length;
    const ai = list.filter((a) => resolveArticleCategory(a) === 'AI Agents & LLM').length;
    const macro = list.filter((a) => resolveArticleCategory(a) === 'US-Korea Macro Economy').length;
    const sci = list.filter((a) => resolveArticleCategory(a) === 'Science & Research').length;
    const highPriority = list.filter((a) => (Number(a.importance_score) || 0) >= 9).length;
    const avg =
      total > 0
        ? (
            list.reduce((sum, a) => sum + (Number(a.importance_score) || 0), 0) / total
          ).toFixed(1)
        : '0.0';

    const elTotal = document.getElementById('stat-total');
    const elGolf = document.getElementById('stat-golf');
    const elAi = document.getElementById('stat-ai');
    const elMacro = document.getElementById('stat-macro');
    const elSci = document.getElementById('stat-sci');
    const elAvg = document.getElementById('stat-avg');
    const elHigh = document.getElementById('stat-high-priority');

    if (!state.hasLoadedData && total === 0) {
      if (elTotal) elTotal.textContent = '-';
      if (elGolf) elGolf.textContent = '-';
      if (elAi) elAi.textContent = '-';
      if (elMacro) elMacro.textContent = '-';
      if (elSci) elSci.textContent = '-';
      if (elAvg) elAvg.textContent = '-';
      if (elHigh) {
        elHigh.textContent = state.lang === 'en' ? 'Top (9+) -' : '핵심(9점+) -건';
      }
      return;
    }

    if (state.lang === 'en') {
      if (elTotal) elTotal.textContent = `${total}`;
      if (elGolf) elGolf.textContent = `${golf}`;
      if (elAi) elAi.textContent = `${ai}`;
      if (elMacro) elMacro.textContent = `${macro}`;
      if (elSci) elSci.textContent = `${sci}`;
      if (elAvg) elAvg.textContent = `${avg} / 10`;
      if (elHigh) elHigh.textContent = `Top (9+) ${highPriority}`;
    } else {
      if (elTotal) elTotal.textContent = `${total}건`;
      if (elGolf) elGolf.textContent = `${golf}건`;
      if (elAi) elAi.textContent = `${ai}건`;
      if (elMacro) elMacro.textContent = `${macro}건`;
      if (elSci) elSci.textContent = `${sci}건`;
      if (elAvg) elAvg.textContent = `${avg} / 10`;
      if (elHigh) elHigh.textContent = `핵심(9점+) ${highPriority}건`;
    }

    const barGolf = document.getElementById('bar-golf');
    const barAi = document.getElementById('bar-ai');
    const barMacro = document.getElementById('bar-macro');
    const barSci = document.getElementById('bar-sci');

    if (total > 0) {
      if (barGolf) barGolf.style.width = `${(golf / total) * 100}%`;
      if (barAi) barAi.style.width = `${(ai / total) * 100}%`;
      if (barMacro) barMacro.style.width = `${(macro / total) * 100}%`;
      if (barSci) barSci.style.width = `${(sci / total) * 100}%`;
    } else {
      if (barGolf) barGolf.style.width = '25%';
      if (barAi) barAi.style.width = '25%';
      if (barMacro) barMacro.style.width = '25%';
      if (barSci) barSci.style.width = '25%';
    }
  }

  function createScoreBadge(score, isHero) {
    const wrap = document.createElement('div');
    wrap.className = 'inline-flex items-center gap-2';

    if (isHero) {
      const meter = document.createElement('div');
      meter.className = 'hidden sm:flex items-center gap-1';
      meter.setAttribute('aria-hidden', 'true');

      for (let i = 1; i <= 10; i += 1) {
        const dot = document.createElement('span');
        if (i <= score) {
          dot.className =
            score >= 9
              ? 'w-1.5 h-3 rounded-full bg-accent dark:bg-accent-dark'
              : 'w-1.5 h-3 rounded-full bg-ink-primary dark:bg-ink-darkPrimary';
        } else {
          dot.className = 'w-1.5 h-3 rounded-full bg-slate-200 dark:bg-slate-700';
        }
        meter.appendChild(dot);
      }
      wrap.appendChild(meter);
    }

    const badge = document.createElement('span');
    const scoreText =
      state.lang === 'en' ? `Score ${score} / 10` : `중요도 ${score} / 10`;

    if (score >= 9) {
      badge.className =
        'px-2.5 py-1 rounded-full text-xs font-bold bg-accent-soft text-accent dark:bg-accent/20 dark:text-accent-dark border border-accent/20 dark:border-accent-dark/30 tabular-nums';
    } else {
      badge.className =
        'px-2.5 py-1 rounded-full text-xs font-semibold bg-surface-subtle dark:bg-surface-darkSubtle text-ink-body dark:text-ink-darkBody border border-slate-200/80 dark:border-slate-700/70 tabular-nums';
    }
    badge.textContent = scoreText;

    wrap.appendChild(badge);
    return wrap;
  }

  function createBookmarkIcon(scrapped) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('fill', scrapped ? 'currentColor' : 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'shrink-0');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z');
    svg.appendChild(path);
    return svg;
  }

  function createScrapButton(article, inScrapLibrary) {
    const strings = t();
    const articleId = String(
      article.id || article.source_url || article.original_title || ''
    ).trim();
    const scrapped = isScrapped(articleId);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-scrap-id', articleId);
    btn.setAttribute('aria-pressed', scrapped ? 'true' : 'false');
    btn.setAttribute(
      'aria-label',
      scrapped ? strings.scrapBtnAriaRemove : strings.scrapBtnAriaSave
    );

    if (inScrapLibrary) {
      btn.className =
        'scrap-btn unscrap-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-surface-subtle dark:bg-surface-darkSubtle text-ink-primary dark:text-ink-darkPrimary border border-slate-300 dark:border-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-300 dark:hover:bg-red-950/50 dark:hover:text-red-400 dark:hover:border-red-800 transition-all duration-150';
    } else if (scrapped) {
      btn.className =
        'scrap-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-accent text-white dark:bg-accent-dark dark:text-canvas-dark border border-accent dark:border-accent-dark shadow-sm hover:opacity-90 transition-all duration-150';
    } else {
      btn.className =
        'scrap-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-surface-subtle dark:bg-surface-darkSubtle text-ink-body dark:text-ink-darkBody border border-slate-200/80 dark:border-slate-700/70 hover:border-accent hover:text-accent dark:hover:border-accent-dark dark:hover:text-accent-dark transition-all duration-150';
    }

    btn.appendChild(createBookmarkIcon(scrapped));

    const labelSpan = document.createElement('span');
    if (inScrapLibrary) {
      labelSpan.textContent = strings.unscrapBtnLabel;
    } else {
      labelSpan.textContent = scrapped ? strings.scrappedBtnLabel : strings.scrapBtnLabel;
    }
    btn.appendChild(labelSpan);

    btn.addEventListener('click', () => {
      toggleScrap(article);
    });

    return btn;
  }

  function createFooterBlock(article, inScrapLibrary) {
    const strings = t();
    const footerWrap = document.createElement('div');
    footerWrap.className =
      'pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3';

    if (Array.isArray(article.tags) && article.tags.length > 0) {
      const tagsContainer = document.createElement('div');
      tagsContainer.className = 'flex flex-wrap gap-1.5';

      article.tags.forEach((tag) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className =
          'px-2.5 py-1 rounded-lg text-xs font-medium bg-surface-subtle/80 dark:bg-surface-darkSubtle text-ink-body dark:text-ink-darkBody hover:bg-accent-soft hover:text-accent dark:hover:bg-accent/20 dark:hover:text-accent-dark transition-colors';
        chip.textContent = `#${tag}`;
        chip.addEventListener('click', () => {
          if (inScrapLibrary || state.view === 'scraps') {
            setScrapSearchQuery(String(tag));
          } else {
            setSearchQuery(String(tag));
          }
        });
        tagsContainer.appendChild(chip);
      });

      footerWrap.appendChild(tagsContainer);
    }

    const scrapEntry = getScrapEntry(
      article.id || article.source_url || article.original_title
    );
    if (scrapEntry && scrapEntry.scrapped_at) {
      const scrapTimeRow = document.createElement('p');
      scrapTimeRow.className =
        'text-[11px] font-medium text-accent dark:text-accent-dark tabular-nums';
      scrapTimeRow.textContent = `${strings.scrappedTimePrefix}${formatTimestamp(scrapEntry.scrapped_at)}`;
      footerWrap.appendChild(scrapTimeRow);
    }

    const bottomRow = document.createElement('div');
    bottomRow.className = 'flex items-center justify-between gap-2 text-xs';

    const metaText = document.createElement('span');
    metaText.className = 'text-ink-muted dark:text-ink-darkMuted font-medium truncate tabular-nums';
    metaText.textContent = `${article.source_name || ''} · ${article.published_date || ''}`;

    const sourceLink = document.createElement('a');
    sourceLink.href = article.source_url || '#';
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener noreferrer';
    sourceLink.className =
      'shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-subtle/70 dark:bg-surface-darkSubtle font-semibold text-xs text-ink-primary dark:text-ink-darkPrimary hover:bg-accent hover:text-white dark:hover:bg-accent-dark dark:hover:text-canvas-dark transition-colors';
    sourceLink.textContent = strings.readOriginal;

    bottomRow.appendChild(metaText);
    bottomRow.appendChild(sourceLink);
    footerWrap.appendChild(bottomRow);

    return footerWrap;
  }

  // SPEC.md 3.4 & 5.3 & 5.6 & 5.7: 기사 카드 생성 (모든 텍스트는 textContent로 바인딩)
  function createArticleCard(article, isTopStory, inScrapLibrary) {
    const strings = t();
    const categoryName = resolveArticleCategory(article);
    const catMeta = getCategoryMeta(categoryName);

    const score = Number(article.importance_score) || 0;
    const displayTitle = pickArticleField(
      article.english_title,
      article.korean_title || article.original_title
    );
    const displaySummary = pickArticleField(article.summary_en, article.summary);
    const displayPmInsights = pickArticleField(
      article.pm_insights_en,
      article.pm_insights
    );

    if (isTopStory) {
      const heroCard = document.createElement('article');
      heroCard.className =
        'hero-surface rounded-2xl border border-accent/25 dark:border-accent-dark/30 shadow-soft-lg dark:shadow-soft-dark p-6 sm:p-8 transition-all duration-200';

      const topBar = document.createElement('div');
      topBar.className =
        'flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-200/70 dark:border-slate-800';

      const leftMeta = document.createElement('div');
      leftMeta.className = 'flex flex-wrap items-center gap-2';

      const catBadge = document.createElement('span');
      catBadge.className = catMeta.heroBadgeClass;
      catBadge.textContent = formatCategoryBadgeText(catMeta);

      leftMeta.appendChild(catBadge);

      const rightControls = document.createElement('div');
      rightControls.className = 'flex flex-wrap items-center gap-2';
      rightControls.appendChild(createScoreBadge(score, true));
      rightControls.appendChild(createScrapButton(article, false));

      topBar.appendChild(leftMeta);
      topBar.appendChild(rightControls);
      heroCard.appendChild(topBar);

      const grid = document.createElement('div');
      grid.id = 'top-story-grid';
      grid.className = 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start';

      const leftCol = document.createElement('div');
      leftCol.className = 'lg:col-span-7 space-y-3.5';

      const mainTitle = document.createElement('h3');
      mainTitle.className =
        'text-xl sm:text-2xl lg:text-[26px] font-extrabold text-ink-primary dark:text-ink-darkPrimary leading-[1.38] tracking-tight';
      mainTitle.textContent = displayTitle;

      const origTitle = document.createElement('p');
      origTitle.className =
        'text-xs sm:text-sm text-ink-muted dark:text-ink-darkMuted leading-relaxed font-normal';
      origTitle.textContent = article.original_title || '';

      const summaryP = document.createElement('p');
      summaryP.className =
        'text-sm sm:text-[15.5px] text-ink-body dark:text-ink-darkBody leading-[1.8] pt-1 font-normal';
      summaryP.textContent = displaySummary;

      leftCol.appendChild(mainTitle);
      leftCol.appendChild(origTitle);
      leftCol.appendChild(summaryP);

      const rightCol = document.createElement('div');
      rightCol.className =
        'lg:col-span-5 bg-surface-light/90 dark:bg-surface-darkSubtle/80 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between h-full';

      const pmWrap = document.createElement('div');
      pmWrap.className = catMeta.pmBoxClass;

      const pmHeader = document.createElement('div');
      pmHeader.className = 'flex items-center gap-2 mb-2';

      const pmDot = document.createElement('span');
      pmDot.className = catMeta.pmDotClass;
      pmDot.setAttribute('aria-hidden', 'true');

      const pmHeading = document.createElement('p');
      pmHeading.className = catMeta.pmLabelClass;
      pmHeading.textContent = strings.pmHeadingHero;

      pmHeader.appendChild(pmDot);
      pmHeader.appendChild(pmHeading);

      const pmText = document.createElement('p');
      pmText.className =
        'text-xs sm:text-sm text-ink-primary dark:text-ink-darkPrimary leading-[1.74] font-medium';
      pmText.textContent = displayPmInsights;

      pmWrap.appendChild(pmHeader);
      pmWrap.appendChild(pmText);

      rightCol.appendChild(pmWrap);
      rightCol.appendChild(createFooterBlock(article, false));

      grid.appendChild(leftCol);
      grid.appendChild(rightCol);
      heroCard.appendChild(grid);

      return heroCard;
    }

    // 일반 그리드 카드 및 스크랩 보관함 카드
    const card = document.createElement('article');
    card.className =
      'bg-surface-light dark:bg-surface-dark rounded-2xl border border-slate-200/80 dark:border-slate-800/90 shadow-soft dark:shadow-soft-dark p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft-lg hover:border-slate-300 dark:hover:border-slate-700';

    const bodyWrap = document.createElement('div');

    const topBar = document.createElement('div');
    topBar.className = 'flex flex-wrap items-center justify-between gap-2 mb-3.5';

    const catLabel = document.createElement('span');
    catLabel.className = catMeta.cardBadgeClass;
    catLabel.textContent = formatCategoryBadgeText(catMeta);

    const rightControls = document.createElement('div');
    rightControls.className = 'inline-flex items-center gap-1.5';
    rightControls.appendChild(createScoreBadge(score, false));
    rightControls.appendChild(createScrapButton(article, Boolean(inScrapLibrary)));

    topBar.appendChild(catLabel);
    topBar.appendChild(rightControls);
    bodyWrap.appendChild(topBar);

    const mainTitle = document.createElement('h3');
    mainTitle.className =
      'text-[17px] sm:text-[18.5px] font-bold text-ink-primary dark:text-ink-darkPrimary leading-[1.42] tracking-tight mb-1.5';
    mainTitle.textContent = displayTitle;
    bodyWrap.appendChild(mainTitle);

    const origTitle = document.createElement('p');
    origTitle.className =
      'text-xs text-ink-muted dark:text-ink-darkMuted mb-3.5 leading-relaxed font-normal';
    origTitle.textContent = article.original_title || '';
    bodyWrap.appendChild(origTitle);

    const summaryP = document.createElement('p');
    summaryP.className =
      'text-sm text-ink-body dark:text-ink-darkBody leading-[1.76] mb-4 font-normal';
    summaryP.textContent = displaySummary;
    bodyWrap.appendChild(summaryP);

    const pmBox = document.createElement('div');
    pmBox.className = catMeta.pmBoxClass;

    const pmHeader = document.createElement('div');
    pmHeader.className = 'flex items-center gap-1.5 mb-1.5';

    const pmDot = document.createElement('span');
    pmDot.className = catMeta.pmDotClass;
    pmDot.setAttribute('aria-hidden', 'true');

    const pmHeading = document.createElement('p');
    pmHeading.className = catMeta.pmLabelClass;
    pmHeading.textContent = strings.pmHeadingCard;

    pmHeader.appendChild(pmDot);
    pmHeader.appendChild(pmHeading);

    const pmText = document.createElement('p');
    pmText.className =
      'text-xs sm:text-[13.5px] text-ink-primary dark:text-ink-darkPrimary leading-[1.7] font-medium';
    pmText.textContent = displayPmInsights;

    pmBox.appendChild(pmHeader);
    pmBox.appendChild(pmText);
    bodyWrap.appendChild(pmBox);

    card.appendChild(bodyWrap);
    card.appendChild(createFooterBlock(article, Boolean(inScrapLibrary)));

    return card;
  }

  function updateActiveFilterBar(filteredCount) {
    const statusBox = document.getElementById('active-filter-status');
    const statusText = document.getElementById('active-filter-text');
    if (!statusBox || !statusText) return;

    const hasCategory = state.category !== 'all';
    const hasSearch = state.search.trim().length > 0;

    if (!hasCategory && !hasSearch) {
      statusBox.classList.add('hidden');
      return;
    }

    const parts = [];
    if (state.lang === 'en') {
      if (hasCategory) {
        parts.push(`Category: ${state.category}`);
      }
      if (hasSearch) {
        parts.push(`Search: "${state.search.trim()}"`);
      }
      const noun = filteredCount === 1 ? 'article' : 'articles';
      statusText.textContent = `Active filters (${parts.join(' · ')}) — Showing ${filteredCount} ${noun}`;
    } else {
      if (hasCategory) {
        const catMeta = getCategoryMeta(state.category);
        const koSuffix =
          catMeta.koLabel && catMeta.koLabel !== state.category
            ? ` (${catMeta.koLabel})`
            : '';
        parts.push(`카테고리: ${state.category}${koSuffix}`);
      }
      if (hasSearch) {
        parts.push(`검색어: "${state.search.trim()}"`);
      }
      statusText.textContent = `적용된 필터 (${parts.join(' · ')}) — 총 ${filteredCount}건 표시 중`;
    }

    statusBox.classList.remove('hidden');
  }

  function updateScrapActiveFilterBar(filteredCount) {
    const statusBox = document.getElementById('scrap-active-filter-status');
    const statusText = document.getElementById('scrap-active-filter-text');
    if (!statusBox || !statusText) return;

    const hasCategory = state.scrapCategory !== 'all';
    const hasSearch = state.scrapSearch.trim().length > 0;

    if (!hasCategory && !hasSearch) {
      statusBox.classList.add('hidden');
      return;
    }

    const parts = [];
    if (state.lang === 'en') {
      if (hasCategory) {
        parts.push(`Category: ${state.scrapCategory}`);
      }
      if (hasSearch) {
        parts.push(`Search: "${state.scrapSearch.trim()}"`);
      }
      const noun = filteredCount === 1 ? 'saved article' : 'saved articles';
      statusText.textContent = `Library filters (${parts.join(' · ')}) — Showing ${filteredCount} ${noun}`;
    } else {
      if (hasCategory) {
        const catMeta = getCategoryMeta(state.scrapCategory);
        const koSuffix =
          catMeta.koLabel && catMeta.koLabel !== state.scrapCategory
            ? ` (${catMeta.koLabel})`
            : '';
        parts.push(`카테고리: ${state.scrapCategory}${koSuffix}`);
      }
      if (hasSearch) {
        parts.push(`검색어: "${state.scrapSearch.trim()}"`);
      }
      statusText.textContent = `보관함 필터 (${parts.join(' · ')}) — 총 ${filteredCount}건 표시 중`;
    }

    statusBox.classList.remove('hidden');
  }

  function setSearchQuery(query) {
    state.search = query;
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');
    if (searchInput) searchInput.value = query;
    if (searchClear) searchClear.classList.toggle('hidden', !query);
    renderArticles();
  }

  function setScrapSearchQuery(query) {
    state.scrapSearch = query;
    const scrapSearchInput = document.getElementById('scrap-search-input');
    const scrapSearchClear = document.getElementById('scrap-search-clear');
    if (scrapSearchInput) scrapSearchInput.value = query;
    if (scrapSearchClear) scrapSearchClear.classList.toggle('hidden', !query);
    renderScrapLibrary();
  }

  function resetAllFilters() {
    state.category = 'all';
    state.sort = 'importance';
    state.search = '';
    setStorage(STORAGE_KEYS.CATEGORY, 'all');
    setStorage(STORAGE_KEYS.SORT, 'importance');

    const sortEl = document.getElementById('sort-select');
    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');

    if (sortEl) sortEl.value = 'importance';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.add('hidden');

    updateCategoryTabsUI();
    renderArticles();
  }

  function resetScrapFilters() {
    state.scrapCategory = 'all';
    state.scrapSearch = '';

    const scrapSearchInput = document.getElementById('scrap-search-input');
    const scrapSearchClear = document.getElementById('scrap-search-clear');
    if (scrapSearchInput) scrapSearchInput.value = '';
    if (scrapSearchClear) scrapSearchClear.classList.add('hidden');

    updateScrapCategoryTabsUI();
    renderScrapLibrary();
  }

  function matchesSearch(article, queryLower) {
    if (!queryLower) return true;
    const categoryName = resolveArticleCategory(article);
    const catMeta = getCategoryMeta(categoryName);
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
      categoryName,
      catMeta.label,
      catMeta.koLabel,
      catMeta.enLabel,
      catMeta.idPrefix
    ];
    const inText = fields.some(
      (f) => typeof f === 'string' && f.toLowerCase().includes(queryLower)
    );
    if (inText) return true;
    return (
      Array.isArray(article.tags) &&
      article.tags.some((tag) => String(tag).toLowerCase().includes(queryLower))
    );
  }

  function renderScrapLibrary() {
    const groupsContainer = document.getElementById('scrap-groups-container');
    const emptyState = document.getElementById('scrap-empty-state');
    const strings = t();

    updateScrapCountUI();

    const q = state.scrapSearch.trim().toLowerCase();
    const sortedScraps = sortScrapsNewestFirst(state.scraps.slice());

    const filteredScraps = sortedScraps.filter((entry) => {
      const catName = resolveArticleCategory(entry);
      if (state.scrapCategory !== 'all' && catName !== state.scrapCategory) {
        return false;
      }
      return matchesSearch(entry, q);
    });

    updateScrapActiveFilterBar(filteredScraps.length);

    if (filteredScraps.length === 0) {
      if (groupsContainer) {
        groupsContainer.replaceChildren();
        groupsContainer.classList.add('hidden');
      }
      if (state.scraps.length === 0) {
        setTextById('scrap-empty-heading', strings.emptyScrapHeading);
        setTextById('scrap-empty-desc', strings.emptyScrapDesc);
        setTextById('scrap-empty-action-btn', strings.emptyScrapBtn);
      } else {
        setTextById('scrap-empty-heading', strings.emptyScrapFilterHeading);
        setTextById('scrap-empty-desc', strings.emptyScrapFilterDesc);
        setTextById('scrap-empty-action-btn', strings.emptyScrapFilterBtn);
      }
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (!groupsContainer) return;

    // 스크랩한 날짜별 그룹화 (최근 날짜가 위로, 각 그룹 내부도 최근 스크랩순)
    const groupsMap = new Map();
    filteredScraps.forEach((entry) => {
      const dateKey = getSavedDateKey(entry);
      if (!groupsMap.has(dateKey)) {
        groupsMap.set(dateKey, []);
      }
      groupsMap.get(dateKey).push(entry);
    });

    const sortedDateKeys = Array.from(groupsMap.keys()).sort((a, b) =>
      b.localeCompare(a)
    );

    groupsContainer.replaceChildren();

    sortedDateKeys.forEach((dateKey) => {
      const entries = groupsMap.get(dateKey) || [];
      const groupSection = document.createElement('section');
      groupSection.className = 'scrap-date-group space-y-4';
      groupSection.setAttribute('data-saved-date', dateKey);

      const headerRow = document.createElement('div');
      headerRow.className =
        'flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-surface-light dark:bg-surface-dark border border-slate-200/80 dark:border-slate-800/90 shadow-soft';

      const titleWrap = document.createElement('div');
      titleWrap.className = 'flex items-center gap-2.5';

      const dot = document.createElement('span');
      dot.className = 'w-2.5 h-2.5 rounded-full bg-accent dark:bg-accent-dark shrink-0';
      dot.setAttribute('aria-hidden', 'true');

      const heading = document.createElement('h3');
      heading.className =
        'scrap-date-heading text-sm sm:text-base font-extrabold text-ink-primary dark:text-ink-darkPrimary tabular-nums tracking-tight';
      heading.textContent = `${strings.savedDatePrefix}${formatSavedDateGroupHeading(dateKey)}`;

      titleWrap.appendChild(dot);
      titleWrap.appendChild(heading);

      const countBadge = document.createElement('span');
      countBadge.className =
        'px-2.5 py-1 rounded-full text-xs font-bold bg-accent-soft text-accent dark:bg-surface-darkSubtle dark:text-accent-dark tabular-nums';
      countBadge.textContent =
        state.lang === 'en'
          ? `${entries.length} saved`
          : `${entries.length}건 스크랩`;

      headerRow.appendChild(titleWrap);
      headerRow.appendChild(countBadge);
      groupSection.appendChild(headerRow);

      const grid = document.createElement('div');
      grid.className =
        'scrap-date-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 print:grid-cols-1';

      entries.forEach((article) => {
        grid.appendChild(createArticleCard(article, false, true));
      });

      groupSection.appendChild(grid);
      groupsContainer.appendChild(groupSection);
    });

    groupsContainer.classList.remove('hidden');
  }

  function renderArticles() {
    const topStorySection = document.getElementById('top-story-section');
    const topStoryContainer = document.getElementById('top-story-container');
    const gridSection = document.getElementById('articles-grid-section');
    const gridContainer = document.getElementById('articles-grid');
    const emptyState = document.getElementById('empty-state');
    const feedCountLabel = document.getElementById('feed-count-label');
    const strings = t();

    if (!state.hasLoadedData && state.articles.length === 0) {
      return;
    }

    const q = state.search.trim().toLowerCase();

    const filtered = state.articles.filter((article) => {
      const catName = resolveArticleCategory(article);
      if (state.category !== 'all' && catName !== state.category) {
        return false;
      }
      return matchesSearch(article, q);
    });

    updateActiveFilterBar(filtered.length);

    if (filtered.length === 0) {
      if (topStorySection) topStorySection.classList.add('hidden');
      if (gridSection) gridSection.classList.add('hidden');
      setTextById('empty-heading', strings.emptyFilterHeading);
      setTextById('empty-desc', strings.emptyFilterDesc);
      setTextById('reset-filter-btn', strings.emptyFilterBtn);
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    setTextById('grid-section-heading', strings.gridHeadingDefault);

    // 최고 중요도 기사 1건 선정 (SPEC.md 3.3)
    let topIndex = 0;
    let highestScore = -1;
    let topDate = '';
    filtered.forEach((article, idx) => {
      const score = Number(article.importance_score) || 0;
      const pubDate = String(article.published_date || '');
      if (
        score > highestScore ||
        (score === highestScore && state.sort === 'latest' && pubDate.localeCompare(topDate) > 0)
      ) {
        highestScore = score;
        topDate = pubDate;
        topIndex = idx;
      }
    });

    const topArticle = filtered[topIndex];
    const restArticles = filtered.filter((_, idx) => idx !== topIndex);

    // 정렬 (중요도순 / 최신순)
    restArticles.sort((a, b) => {
      if (state.sort === 'latest') {
        const byDate = String(b.published_date || '').localeCompare(String(a.published_date || ''));
        if (byDate !== 0) return byDate;
        return (Number(b.importance_score) || 0) - (Number(a.importance_score) || 0);
      }
      const byScore = (Number(b.importance_score) || 0) - (Number(a.importance_score) || 0);
      if (byScore !== 0) return byScore;
      return String(b.published_date || '').localeCompare(String(a.published_date || ''));
    });

    if (topStoryContainer && topStorySection) {
      topStoryContainer.replaceChildren(createArticleCard(topArticle, true, false));
      topStorySection.classList.remove('hidden');
    }

    if (gridContainer && gridSection) {
      gridContainer.replaceChildren();
      if (restArticles.length > 0) {
        restArticles.forEach((article) => {
          gridContainer.appendChild(createArticleCard(article, false, false));
        });
        if (feedCountLabel) {
          const moreNoun = restArticles.length === 1 ? 'story' : 'stories';
          feedCountLabel.textContent =
            state.lang === 'en'
              ? `${restArticles.length} more ${moreNoun}`
              : `외 ${restArticles.length}건의 브리핑`;
        }
        gridSection.classList.remove('hidden');
      } else {
        gridSection.classList.add('hidden');
      }
    }
  }

  async function fetchNews() {
    const loadingSkeleton = document.getElementById('loading-skeleton');
    const errorState = document.getElementById('error-state');
    const execSkeleton = document.getElementById('exec-summary-skeleton');
    const execText = document.getElementById('exec-summary-text');

    if (loadingSkeleton) loadingSkeleton.classList.remove('hidden');
    if (errorState) errorState.classList.add('hidden');

    try {
      const response = await fetch(`./data/news.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (!data || !Array.isArray(data.articles)) {
        throw new Error('Invalid schema');
      }

      state.articles = data.articles;
      state.updatedAt = data.updated_at || '';
      state.executiveSummary = data.executive_summary || '';
      state.executiveSummaryEn = data.executive_summary_en || '';
      state.hasLoadedData = true;
      state.lastError = '';

      enrichScrapsWithFetchedArticles(state.articles);

      const strings = t();
      const formattedUpdated = formatTimestamp(state.updatedAt);
      setTextById('last-updated', `${strings.lastUpdatedPrefix}${formattedUpdated}`);
      setTextById('footer-updated-at', `${strings.footerUpdatedPrefix}${formattedUpdated}`);

      if (execSkeleton) execSkeleton.classList.add('hidden');
      if (execText) {
        execText.textContent = pickArticleField(
          state.executiveSummaryEn,
          state.executiveSummary
        );
        execText.classList.remove('hidden');
      }

      renderMetrics(state.articles);
      updateCategoryTabsUI();
      updateScrapCategoryTabsUI();
      if (loadingSkeleton) loadingSkeleton.classList.add('hidden');
      renderArticles();
      renderScrapLibrary();
    } catch (err) {
      state.lastError = err && err.message ? err.message : 'Error';
      if (loadingSkeleton) loadingSkeleton.classList.add('hidden');
      if (execSkeleton) execSkeleton.classList.add('hidden');
      if (errorState) errorState.classList.remove('hidden');
      setTextById(
        'error-message',
        state.lang === 'en'
          ? `Could not load ./data/news.json (${state.lastError}).`
          : `데이터(./data/news.json)를 불러오지 못했습니다 (${state.lastError}).`
      );
      renderScrapLibrary();
    }
  }

  function bindEvents() {
    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
      langToggle.addEventListener('click', toggleLang);
    }

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', toggleTheme);
    }

    const scrapLibraryBtn = document.getElementById('scrap-library-btn');
    if (scrapLibraryBtn) {
      scrapLibraryBtn.addEventListener('click', () => {
        openScrapLibrary();
      });
    }

    const backToBriefingBtn = document.getElementById('back-to-briefing-btn');
    if (backToBriefingBtn) {
      backToBriefingBtn.addEventListener('click', () => {
        closeScrapLibrary();
      });
    }

    window.addEventListener('hashchange', syncViewWithHash);
    window.addEventListener('popstate', syncViewWithHash);

    const exportBtn = document.getElementById('scrap-export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', exportScrapsJson);
    }

    const importBtn = document.getElementById('scrap-import-btn');
    const importInput = document.getElementById('scrap-import-input');
    if (importBtn && importInput) {
      importBtn.addEventListener('click', () => {
        importInput.click();
      });
      importInput.addEventListener('change', handleImportFileChange);
    }

    const tabs = document.querySelectorAll('.cat-tab');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const cat = tab.getAttribute('data-category') || 'all';
        state.category = cat;
        setStorage(STORAGE_KEYS.CATEGORY, cat);
        updateCategoryTabsUI();
        renderArticles();
      });
    });

    const scrapTabs = document.querySelectorAll('.scrap-cat-tab');
    scrapTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const cat = tab.getAttribute('data-scrap-category') || 'all';
        state.scrapCategory = cat;
        updateScrapCategoryTabsUI();
        renderScrapLibrary();
      });
    });

    const metricCatBtns = document.querySelectorAll('.metric-cat-btn');
    metricCatBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-metric-category') || 'all';
        state.category = state.category === cat ? 'all' : cat;
        setStorage(STORAGE_KEYS.CATEGORY, state.category);
        updateCategoryTabsUI();
        renderArticles();
      });
    });

    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        state.sort = e.target.value === 'latest' ? 'latest' : 'importance';
        setStorage(STORAGE_KEYS.SORT, state.sort);
        renderArticles();
      });
    }

    const searchInput = document.getElementById('search-input');
    const searchClear = document.getElementById('search-clear');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.search = e.target.value || '';
        if (searchClear) {
          searchClear.classList.toggle('hidden', !state.search);
        }
        renderArticles();
      });

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.search) {
          setSearchQuery('');
        }
      });
    }

    if (searchClear) {
      searchClear.addEventListener('click', () => {
        setSearchQuery('');
        if (searchInput) searchInput.focus();
      });
    }

    const scrapSearchInput = document.getElementById('scrap-search-input');
    const scrapSearchClear = document.getElementById('scrap-search-clear');

    if (scrapSearchInput) {
      scrapSearchInput.addEventListener('input', (e) => {
        state.scrapSearch = e.target.value || '';
        if (scrapSearchClear) {
          scrapSearchClear.classList.toggle('hidden', !state.scrapSearch);
        }
        renderScrapLibrary();
      });

      scrapSearchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.scrapSearch) {
          setScrapSearchQuery('');
        }
      });
    }

    if (scrapSearchClear) {
      scrapSearchClear.addEventListener('click', () => {
        setScrapSearchQuery('');
        if (scrapSearchInput) scrapSearchInput.focus();
      });
    }

    // '/' 단축키로 현재 화면의 검색창 포커스
    document.addEventListener('keydown', (e) => {
      const activeEl = document.activeElement;
      if (
        e.key === '/' &&
        activeEl !== searchInput &&
        activeEl !== scrapSearchInput &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((activeEl && activeEl.tagName) || '')
      ) {
        e.preventDefault();
        if (state.view === 'scraps' && scrapSearchInput) {
          scrapSearchInput.focus();
        } else if (searchInput) {
          searchInput.focus();
        }
      }
    });

    const resetBtn = document.getElementById('reset-filter-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', resetAllFilters);
    }

    const inlineResetBtn = document.getElementById('inline-reset-btn');
    if (inlineResetBtn) {
      inlineResetBtn.addEventListener('click', resetAllFilters);
    }

    const scrapInlineResetBtn = document.getElementById('scrap-inline-reset-btn');
    if (scrapInlineResetBtn) {
      scrapInlineResetBtn.addEventListener('click', resetScrapFilters);
    }

    const scrapEmptyActionBtn = document.getElementById('scrap-empty-action-btn');
    if (scrapEmptyActionBtn) {
      scrapEmptyActionBtn.addEventListener('click', () => {
        if (state.scraps.length === 0) {
          closeScrapLibrary();
        } else {
          resetScrapFilters();
        }
      });
    }

    const retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', fetchNews);
    }

    const backToTop = document.getElementById('back-to-top');
    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScraps();
    initTheme();
    initLang();
    initFilters();
    bindEvents();
    syncViewWithHash();
    fetchNews();
  });
})();
