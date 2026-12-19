import { ACCENT_PALETTES, APP_ICON_META, SITE_CATALOG } from '../data/catalog';
import type {
  BrowserSettings,
  BrowserTab,
  FavoriteTile,
  PageKey,
  SpaceId,
} from '../types/browser';

export interface SearchResultItem {
  id: string;
  kind: 'open-tab' | 'favorite' | 'site' | 'direct-url' | 'web-search';
  title: string;
  subtitle: string;
  pageKey: PageKey;
  url: string;
  tabId?: string;
  spaceId?: SpaceId;
  query?: string;
  score: number;
}

export function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  const t = target.toLowerCase();
  if (!q) return 1;
  if (t === q) return 100;
  if (t.startsWith(q)) return 85;
  const idx = t.indexOf(q);
  if (idx !== -1) return 70 - Math.min(idx, 20);

  // Ordered subsequence match
  let qi = 0;
  let consecutive = 0;
  let bonus = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      bonus += consecutive * 3;
    } else {
      consecutive = 0;
    }
  }
  if (qi === q.length) {
    return Math.min(55, 25 + bonus);
  }
  return 0;
}

export function extractDomain(rawInput: string): string {
  const cleaned = rawInput.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '');
  const firstSlash = cleaned.indexOf('/');
  return firstSlash === -1 ? cleaned : cleaned.slice(0, firstSlash);
}

export function looksLikeUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  return /^https?:\/\//i.test(trimmed) || /^[a-z0-9-]+(\.[a-z]{2,})+/i.test(trimmed);
}

export function resolveSiteFromInput(input: string): {
  pageKey: PageKey;
  url: string;
  title: string;
  domain: string;
  query?: string;
} {
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  if (lower.includes('developer.apple.com') || lower === 'wkwebview' || lower === 'swift docs') {
    const s = SITE_CATALOG.wkwebview;
    return { pageKey: 'wkwebview', url: s.url, title: s.title, domain: s.domain };
  }
  if (lower.includes('github.com') || lower === 'github') {
    const s = SITE_CATALOG.github;
    return { pageKey: 'github', url: s.url, title: s.title, domain: s.domain };
  }
  if (lower.includes('linear.app') || lower === 'linear') {
    const s = SITE_CATALOG.linear;
    return { pageKey: 'linear', url: s.url, title: s.title, domain: s.domain };
  }
  if (lower.includes('essays.prism') || lower === 'essays' || lower === 'essay') {
    const s = SITE_CATALOG.essay;
    return { pageKey: 'essay', url: s.url, title: s.title, domain: s.domain };
  }
  if (lower.includes('studio.prism') || lower.includes('motion') || lower === 'reel') {
    const s = SITE_CATALOG['motion-reel'];
    return { pageKey: 'motion-reel', url: s.url, title: s.title, domain: s.domain };
  }
  if (lower.includes('webkit.org') || lower === 'webkit') {
    const s = SITE_CATALOG.webkit;
    return { pageKey: 'webkit', url: s.url, title: s.title, domain: s.domain };
  }

  if (looksLikeUrl(trimmed)) {
    const normalizedUrl = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const domain = extractDomain(normalizedUrl);
    return {
      pageKey: 'custom-search',
      url: normalizedUrl,
      title: domain,
      domain,
      query: trimmed,
    };
  }

  return {
    pageKey: 'custom-search',
    url: `https://search.prism.dev/?q=${encodeURIComponent(trimmed)}`,
    title: `${trimmed} — Search`,
    domain: 'search.prism.dev',
    query: trimmed,
  };
}

export function fuzzySearchAll(
  query: string,
  tabs: BrowserTab[],
  favorites: FavoriteTile[],
  isPrivateMode: boolean,
): SearchResultItem[] {
  const q = query.trim();
  const results: SearchResultItem[] = [];

  // 1. Open tabs matching current privacy scope
  const scopedTabs = tabs.filter((t) => t.isPrivate === isPrivateMode && t.pageKey !== 'start');
  for (const tab of scopedTabs) {
    const score = q
      ? Math.max(fuzzyScore(q, tab.title), fuzzyScore(q, tab.domain), fuzzyScore(q, tab.url))
      : 60;
    if (score > 0) {
      results.push({
        id: `tab-${tab.id}`,
        kind: 'open-tab',
        title: tab.title,
        subtitle: `Switch to tab · ${tab.domain}`,
        pageKey: tab.pageKey,
        url: tab.url,
        tabId: tab.id,
        spaceId: tab.spaceId,
        score: score + 15,
      });
    }
  }

  // 2. Favorites
  for (const fav of favorites) {
    const score = q
      ? Math.max(fuzzyScore(q, fav.label), fuzzyScore(q, fav.domain), fuzzyScore(q, fav.url))
      : 50;
    if (score > 0) {
      results.push({
        id: `fav-${fav.id}`,
        kind: 'favorite',
        title: fav.label,
        subtitle: fav.domain,
        pageKey: fav.pageKey,
        url: fav.url,
        score: score + 8,
      });
    }
  }

  // 3. Built-in site summaries (when searching)
  if (q) {
    for (const site of Object.values(SITE_CATALOG)) {
      if (site.pageKey === 'start') continue;
      if (results.some((r) => r.kind === 'favorite' && r.pageKey === site.pageKey)) continue;
      const score = Math.max(
        fuzzyScore(q, site.title),
        fuzzyScore(q, site.domain),
        fuzzyScore(q, site.summary),
      );
      if (score > 0) {
        results.push({
          id: `site-${site.pageKey}`,
          kind: 'site',
          title: site.title,
          subtitle: site.domain,
          pageKey: site.pageKey,
          url: site.url,
          score,
        });
      }
    }

    // 4. Direct URL or Web Search action
    const resolved = resolveSiteFromInput(q);
    if (looksLikeUrl(q)) {
      results.push({
        id: 'direct-url',
        kind: 'direct-url',
        title: `Go to ${resolved.domain}`,
        subtitle: resolved.url,
        pageKey: resolved.pageKey,
        url: resolved.url,
        query: resolved.query,
        score: 120,
      });
    } else {
      results.push({
        id: 'web-search',
        kind: 'web-search',
        title: `Search "${q}"`,
        subtitle: 'Private search via Prism',
        pageKey: 'custom-search',
        url: `https://search.prism.dev/?q=${encodeURIComponent(q)}`,
        query: q,
        score: 10,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 8);
}

export function navigateTab(
  tabs: BrowserTab[],
  tabId: string,
  pageKey: PageKey,
  custom?: { url: string; title: string; domain: string; query?: string },
): BrowserTab[] {
  return tabs.map((tab) => {
    if (tab.id !== tabId) return tab;
    const siteMeta = pageKey !== 'custom-search' ? SITE_CATALOG[pageKey] : undefined;
    const nextUrl = custom?.url ?? siteMeta?.url ?? 'prism://start';
    const nextTitle =
      custom?.title ??
      (tab.isPrivate && pageKey === 'start' ? 'Private Start Page' : siteMeta?.title ?? 'Start Page');
    const nextDomain =
      custom?.domain ??
      (tab.isPrivate && pageKey === 'start' ? 'Private Browsing' : siteMeta?.domain ?? 'Start Page');

    const truncatedHistory = tab.history.slice(0, tab.historyIndex + 1);
    const nextHistory = [
      ...truncatedHistory,
      { pageKey, url: nextUrl, title: nextTitle, query: custom?.query },
    ];
    const hasAudio = Boolean(siteMeta?.hasAudio);

    return {
      ...tab,
      pageKey,
      url: nextUrl,
      title: nextTitle,
      domain: nextDomain,
      query: custom?.query,
      hasAudio,
      isAudioPlaying: hasAudio ? true : false,
      isMuted: false,
      history: nextHistory,
      historyIndex: nextHistory.length - 1,
      lastActiveAt: Date.now(),
    };
  });
}

export function goBackTab(tabs: BrowserTab[], tabId: string): BrowserTab[] {
  return tabs.map((tab) => {
    if (tab.id !== tabId || tab.historyIndex <= 0) return tab;
    const nextIndex = tab.historyIndex - 1;
    const entry = tab.history[nextIndex];
    const siteMeta = entry.pageKey !== 'custom-search' ? SITE_CATALOG[entry.pageKey] : undefined;
    return {
      ...tab,
      pageKey: entry.pageKey,
      url: entry.url,
      title: entry.title,
      domain:
        tab.isPrivate && entry.pageKey === 'start'
          ? 'Private Browsing'
          : siteMeta?.domain ?? extractDomain(entry.url),
      query: entry.query,
      hasAudio: Boolean(siteMeta?.hasAudio),
      isAudioPlaying: Boolean(siteMeta?.hasAudio) && !tab.isMuted,
      historyIndex: nextIndex,
      lastActiveAt: Date.now(),
    };
  });
}

export function goForwardTab(tabs: BrowserTab[], tabId: string): BrowserTab[] {
  return tabs.map((tab) => {
    if (tab.id !== tabId || tab.historyIndex >= tab.history.length - 1) return tab;
    const nextIndex = tab.historyIndex + 1;
    const entry = tab.history[nextIndex];
    const siteMeta = entry.pageKey !== 'custom-search' ? SITE_CATALOG[entry.pageKey] : undefined;
    return {
      ...tab,
      pageKey: entry.pageKey,
      url: entry.url,
      title: entry.title,
      domain:
        tab.isPrivate && entry.pageKey === 'start'
          ? 'Private Browsing'
          : siteMeta?.domain ?? extractDomain(entry.url),
      query: entry.query,
      hasAudio: Boolean(siteMeta?.hasAudio),
      isAudioPlaying: Boolean(siteMeta?.hasAudio) && !tab.isMuted,
      historyIndex: nextIndex,
      lastActiveAt: Date.now(),
    };
  });
}

export function createNewTab(spaceId: SpaceId, isPrivate: boolean, idSuffix?: string): BrowserTab {
  const id = `tab-${isPrivate ? 'priv' : spaceId}-${idSuffix ?? Date.now().toString(36)}`;
  return {
    id,
    spaceId,
    isPrivate,
    pageKey: 'start',
    title: isPrivate ? 'Private Start Page' : 'Start Page',
    url: isPrivate ? 'prism://private' : 'prism://start',
    domain: isPrivate ? 'Private Browsing' : 'Start Page',
    pinned: false,
    hasAudio: false,
    isAudioPlaying: false,
    isMuted: false,
    history: [
      {
        pageKey: 'start',
        url: isPrivate ? 'prism://private' : 'prism://start',
        title: isPrivate ? 'Private Start Page' : 'Start Page',
      },
    ],
    historyIndex: 0,
    lastActiveAt: Date.now(),
  };
}

export function getVisibleTabs(tabs: BrowserTab[], spaceId: SpaceId, isPrivateMode: boolean): BrowserTab[] {
  const filtered = tabs.filter((t) =>
    isPrivateMode ? t.isPrivate : !t.isPrivate && t.spaceId === spaceId,
  );
  // Pinned tabs come first while preserving relative order
  return [...filtered].sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

export function closeTabAndResolveActive(
  tabs: BrowserTab[],
  closingTabId: string,
  activeTabId: string,
  spaceId: SpaceId,
  isPrivateMode: boolean,
): { tabs: BrowserTab[]; activeTabId: string } {
  const remaining = tabs.filter((t) => t.id !== closingTabId);
  const visibleRemaining = getVisibleTabs(remaining, spaceId, isPrivateMode);

  if (visibleRemaining.length === 0) {
    const fresh = createNewTab(spaceId, isPrivateMode, 'auto');
    return {
      tabs: [...remaining, fresh],
      activeTabId: fresh.id,
    };
  }

  if (closingTabId !== activeTabId) {
    return { tabs: remaining, activeTabId };
  }

  return {
    tabs: remaining,
    activeTabId: visibleRemaining[0].id,
  };
}

export function togglePinTab(tabs: BrowserTab[], tabId: string): BrowserTab[] {
  return tabs.map((t) => (t.id === tabId ? { ...t, pinned: !t.pinned } : t));
}

export function toggleMuteTab(tabs: BrowserTab[], tabId: string): BrowserTab[] {
  return tabs.map((t) => {
    if (t.id !== tabId) return t;
    const nextMuted = !t.isMuted;
    return {
      ...t,
      isMuted: nextMuted,
      isAudioPlaying: t.hasAudio ? !nextMuted : false,
    };
  });
}

export function togglePlayTabAudio(tabs: BrowserTab[], tabId: string): BrowserTab[] {
  return tabs.map((t) => {
    if (t.id !== tabId || !t.hasAudio) return t;
    const nextPlaying = !t.isAudioPlaying;
    return {
      ...t,
      isAudioPlaying: nextPlaying,
      isMuted: !nextPlaying,
    };
  });
}

export function buildDesignSpecJson(settings: BrowserSettings): Record<string, unknown> {
  const palette = ACCENT_PALETTES.find((p) => p.id === settings.accent) ?? ACCENT_PALETTES[0];
  const iconMeta = APP_ICON_META.find((i) => i.id === settings.appIcon) ?? APP_ICON_META[0];

  const swiftMaterialMap = {
    'ultra-thin': '.ultraThinMaterial',
    thin: '.thinMaterial',
    solid: 'Color(hex: surfaceElevated)',
  } as const;

  return {
    product: 'Prism Slash iOS',
    platform: 'iOS 18',
    architecture: {
      language: 'Swift 6',
      uiFramework: 'SwiftUI',
      webEngine: 'WKWebView + WKContentRuleList',
      persistence: 'GRDB.swift v7',
      audioEngine: 'AVFoundation + ActivityKit',
    },
    activeConfiguration: {
      theme: settings.theme,
      barPosition: settings.barPosition,
      tabSwitcherStyle: settings.tabSwitcherStyle,
      glassVibrancy: settings.glassVibrancy,
      swiftUIMaterial: swiftMaterialMap[settings.glassVibrancy],
      appIcon: {
        id: iconMeta.id,
        name: iconMeta.name,
        description: iconMeta.subtitle,
        cornerCurve: 'continuous',
      },
      accent: {
        id: palette.id,
        name: palette.name,
        swatchHex: palette.swatchHex,
        darkModeActionFill: palette.darkBg,
        darkModeActionInk: palette.darkInk,
        lightModeActionFill: palette.lightBg,
        lightModeActionInk: palette.lightInk,
      },
      privacyDefaults: {
        wkContentRuleListShield: settings.adShieldEnabled,
        smartTabHibernation: settings.smartHibernation,
        privateTabDefault: settings.privateTabDefault,
      },
    },
    tokens: {
      dark: {
        canvas: '#0B0C10',
        frostedChrome: '#141519',
        surfaceElevated: '#1A1C22',
        primaryText: '#F4F4F6',
        secondaryText: '#A1A1AA',
        hairlineBorder: 'rgba(255, 255, 255, 0.09)',
      },
      light: {
        canvas: '#F7F8FA',
        elevatedSheet: '#FFFFFF',
        surfaceSubtle: '#ECEEF2',
        primaryText: '#111318',
        secondaryText: '#525866',
        hairlineBorder: 'rgba(17, 19, 24, 0.08)',
      },
      motion: {
        curve: 'cubic-bezier(0.16, 1, 0.3, 1)',
        durationMs: 165,
        swiftUIAnimation: '.timingCurve(0.16, 1.0, 0.3, 1.0, duration: 0.165)',
      },
      safeAreas: {
        statusBarTopPt: 54,
        dynamicIslandHeightPt: 36,
        bottomHomeIndicatorPt: 34,
        thumbBarHeightPt: 52,
        topBarHeightPt: 46,
      },
      dynamicIslandLiveActivity: {
        idleWidthPt: 120,
        activeWidthPt: 184,
        cornerRadiusPt: 18,
        leadingSlot: '20x20 continuous artwork thumbnail',
        trailingSlot: '3-bar audio waveform equalizer',
      },
    },
  };
}
