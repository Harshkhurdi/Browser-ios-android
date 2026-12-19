import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Circle,
  CircleCheck,
  Clock,
  Copy,
  GitBranch,
  GitFork,
  Pause,
  Play,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SITE_CATALOG } from '../data/catalog';
import type { AccentId, BrowserTab, PageKey, ThemeMode } from '../types/browser';
import { getAccentActionColors } from '../utils/themeHelpers';

interface MockWebpagesProps {
  tab: BrowserTab;
  theme: ThemeMode;
  accentId: AccentId;
  onNavigate: (pageKey: PageKey) => void;
  onToggleTabAudioPlay: (tabId: string) => void;
  onToggleTabMute: (tabId: string) => void;
}

export const MockWebpages: React.FC<MockWebpagesProps> = ({
  tab,
  theme,
  accentId,
  onNavigate,
  onToggleTabAudioPlay,
  onToggleTabMute,
}) => {
  switch (tab.pageKey) {
    case 'wkwebview':
      return <WkWebViewDocsPage theme={theme} accentId={accentId} onNavigate={onNavigate} />;
    case 'github':
      return <GitHubRepoPage theme={theme} accentId={accentId} />;
    case 'linear':
      return <LinearBoardPage theme={theme} accentId={accentId} />;
    case 'essay':
      return <TypographyEssayPage theme={theme} accentId={accentId} />;
    case 'motion-reel':
      return (
        <MotionReelPage
          tab={tab}
          theme={theme}
          accentId={accentId}
          onTogglePlay={() => onToggleTabAudioPlay(tab.id)}
          onToggleMute={() => onToggleTabMute(tab.id)}
        />
      );
    case 'webkit':
      return <WebKitBlogPage theme={theme} accentId={accentId} onNavigate={onNavigate} />;
    case 'custom-search':
    default:
      return <CustomSearchPage tab={tab} theme={theme} accentId={accentId} onNavigate={onNavigate} />;
  }
};

/* 1. Apple WKWebView Swift Docs */
const WkWebViewDocsPage: React.FC<{
  theme: ThemeMode;
  accentId: AccentId;
  onNavigate: (pageKey: PageKey) => void;
}> = ({ theme, accentId, onNavigate }) => {
  const [lang, setLang] = useState<'swift' | 'objc'>('swift');
  const [copied, setCopied] = useState(false);
  const accent = getAccentActionColors(accentId, theme);

  const codeText =
    lang === 'swift'
      ? `let config = WKWebViewConfiguration()
config.defaultWebpagePreferences.allowsContentJavaScript = true
config.userContentController.add(shieldRuleList)

let webView = WKWebView(frame: .zero, configuration: config)
webView.isInspectable = true
webView.allowsBackForwardNavigationGestures = true`
      : `WKWebViewConfiguration *config = [WKWebViewConfiguration new];
[config.userContentController addContentRuleList:shieldRuleList];
WKWebView *webView = [[WKWebView alloc] initWithFrame:CGRectZero
                                        configuration:config];`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(codeText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article className="px-5 pt-4 pb-10 space-y-6 text-[#111318] dark:text-[#F4F4F6]">
      <header className="space-y-2 border-b border-black/[0.07] dark:border-white/[0.08] pb-4">
        <p className="text-[12px] font-medium text-[#525866] dark:text-[#A1A1AA]">
          WebKit · Class · iOS 8.0+ · iOS 18 SDK
        </p>
        <h1 className="text-[26px] font-semibold tracking-tight leading-tight font-mono">
          WKWebView
        </h1>
        <p className="text-[14px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
          An object that displays interactive web content, such as for an in-app browser, with native GPU compositing and isolated content rule lists.
        </p>
      </header>

      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex p-0.5 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.07]">
          <button
            type="button"
            onClick={() => setLang('swift')}
            className={`px-3 py-1.5 rounded-[8px] text-[12px] font-medium ios-transition cursor-pointer ${
              lang === 'swift'
                ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                : 'text-[#525866] dark:text-[#A1A1AA]'
            }`}
          >
            Swift 6
          </button>
          <button
            type="button"
            onClick={() => setLang('objc')}
            className={`px-3 py-1.5 rounded-[8px] text-[12px] font-medium ios-transition cursor-pointer ${
              lang === 'objc'
                ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                : 'text-[#525866] dark:text-[#A1A1AA]'
            }`}
          >
            Objective-C
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[8px] text-[12px] font-medium text-[#525866] dark:text-[#A1A1AA] hover:text-[#111318] dark:hover:text-[#F4F4F6] cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <pre className="p-4 rounded-[14px] bg-[#ECEEF2] dark:bg-[#14151B] border border-black/[0.06] dark:border-white/[0.08] text-[11.5px] leading-relaxed font-mono overflow-x-auto text-[#111318] dark:text-[#E4E4E7]">
        <code>{codeText}</code>
      </pre>

      <section className="space-y-3">
        <h2 className="text-[15px] font-semibold tracking-tight">Key Symbols</h2>
        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07] border-t border-b border-black/[0.06] dark:border-white/[0.07]">
          {[
            {
              name: 'WKContentRuleListStore',
              desc: 'Compiles native tracker & ad-blocking JSON rules at zero JS overhead.',
              target: 'webkit' as PageKey,
            },
            {
              name: 'WKWebsiteDataStore.nonPersistent()',
              desc: 'Backs isolated Private Tabs with ephemeral in-memory cookies.',
              target: 'github' as PageKey,
            },
            {
              name: 'allowsBackForwardNavigationGestures',
              desc: 'Enables 120Hz edge-swipe navigation across tab history.',
              target: 'essay' as PageKey,
            },
          ].map((item) => (
            <button
              key={item.name}
              type="button"
              onClick={() => onNavigate(item.target)}
              className="w-full py-3.5 text-left flex items-start justify-between gap-3 hover:opacity-80 cursor-pointer"
            >
              <div className="min-w-0">
                <p
                  className="text-[13px] font-mono font-medium truncate"
                  style={{ color: accent.text }}
                >
                  {item.name}
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#525866] dark:text-[#A1A1AA] leading-snug">
                  {item.desc}
                </p>
              </div>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[#525866] dark:text-[#A1A1AA] mt-0.5" />
            </button>
          ))}
        </div>
      </section>
    </article>
  );
};

/* 2. Open-Source GitHub Repo Mobile View */
const GitHubRepoPage: React.FC<{ theme: ThemeMode; accentId: AccentId }> = ({
  theme,
  accentId,
}) => {
  const [starred, setStarred] = useState(true);
  const [branch, setBranch] = useState<'main' | 'ios-18-glass'>('main');
  const accent = getAccentActionColors(accentId, theme);
  const starCount = starred ? '14,285' : '14,284';

  const files =
    branch === 'main'
      ? [
          { name: 'Sources/BrowserChrome', msg: 'Refine bottom thumb-zone inset padding', time: '2h ago' },
          { name: 'Sources/Persistence/GRDBStore.swift', msg: 'Upgrade to GRDB.swift v7 WAL pools', time: '6h ago' },
          { name: 'Sources/Audio/AmbientSynth.swift', msg: 'Add ActivityKit Dynamic Island live feed', time: '1d ago' },
          { name: 'Sources/Shield/ContentRules.json', msg: 'Compact tracker blocklist (18.4 KB)', time: '2d ago' },
        ]
      : [
          { name: 'Sources/Materials/GlassTokens.swift', msg: 'Tune .ultraThinMaterial vibrancy curves', time: '18m ago' },
          { name: 'Sources/BrowserChrome/TopBarMode.swift', msg: 'Zero-reload bar position transition', time: '1h ago' },
          { name: 'Tests/TabStateTests.swift', msg: 'Verify isolated Space persistence', time: '3h ago' },
        ];

  return (
    <div className="px-5 pt-4 pb-10 space-y-5 text-[#111318] dark:text-[#F4F4F6]">
      <header className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[12px] text-[#525866] dark:text-[#A1A1AA] font-mono">
              prism-browser /
            </p>
            <h1 className="text-[22px] font-semibold tracking-tight">prism-ios</h1>
          </div>
          <button
            type="button"
            onClick={() => setStarred((s) => !s)}
            aria-label={starred ? 'Unstar repository' : 'Star repository'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-black/[0.09] dark:border-white/[0.12] text-[12px] font-medium ios-transition active:scale-95 cursor-pointer"
            style={starred ? { backgroundColor: accent.bg, color: accent.ink, borderColor: 'transparent' } : undefined}
          >
            <Star className={`w-3.5 h-3.5 ${starred ? 'fill-current' : ''}`} />
            <span className="tabular-nums">{starCount}</span>
          </button>
        </div>

        <p className="text-[13.5px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
          Calm, open-source native iOS 18 companion to Prism Slash for macOS Sequoia. Swift 6, SwiftUI, WKWebView, GRDB v7, and AVFoundation.
        </p>

        <div className="flex items-center gap-4 text-[12px] text-[#525866] dark:text-[#A1A1AA] tabular-nums">
          <span>MIT License</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <GitFork className="w-3.5 h-3.5" /> 642 forks
          </span>
          <span aria-hidden="true">·</span>
          <span>Swift 98.4%</span>
        </div>
      </header>

      {/* Branch Switcher */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setBranch((b) => (b === 'main' ? 'ios-18-glass' : 'main'))}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.07] text-[12px] font-mono font-medium cursor-pointer"
        >
          <GitBranch className="w-3.5 h-3.5" />
          <span>{branch}</span>
        </button>
        <span className="text-[11.5px] text-[#525866] dark:text-[#A1A1AA] tabular-nums">
          412 commits
        </span>
      </div>

      {/* File Tree */}
      <div className="rounded-[14px] border border-black/[0.07] dark:border-white/[0.09] divide-y divide-black/[0.06] dark:divide-white/[0.07] bg-white/70 dark:bg-[#14151B]">
        {files.map((file) => (
          <div key={file.name} className="px-3.5 py-3 space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12.5px] font-mono font-medium truncate">{file.name}</p>
              <span className="text-[11px] text-[#525866] dark:text-[#A1A1AA] shrink-0 tabular-nums">
                {file.time}
              </span>
            </div>
            <p className="text-[12px] text-[#525866] dark:text-[#A1A1AA] truncate">{file.msg}</p>
          </div>
        ))}
      </div>

      {/* README excerpt */}
      <section className="space-y-2 pt-1">
        <h2 className="text-[13px] font-mono text-[#525866] dark:text-[#A1A1AA]">README.md</h2>
        <div className="p-4 rounded-[14px] border border-black/[0.07] dark:border-white/[0.09] bg-white/60 dark:bg-[#14151B] space-y-2">
          <h3 className="text-[15px] font-semibold">Zero-clutter browsing for iPhone</h3>
          <p className="text-[13px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
            Prism Slash maps every tab space to a lightweight SQLite WAL table via GRDB.swift v7, keeping cold launch under 110ms while preserving native Safari-class battery efficiency.
          </p>
        </div>
      </section>
    </div>
  );
};

/* 3. Linear Mobile Issue Board */
interface IssueItem {
  id: string;
  title: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: string;
  area: string;
}

const INITIAL_ISSUES: IssueItem[] = [
  { id: 'PRS-412', title: 'Zero-reload bottom-to-top bar position switch', status: 'done', priority: 'Urgent', area: 'Chrome' },
  { id: 'PRS-418', title: 'Dynamic Island Live Activity waveform sync', status: 'in-progress', priority: 'High', area: 'Audio' },
  { id: 'PRS-421', title: 'GRDB v7 WAL migration for Space isolation', status: 'in-progress', priority: 'High', area: 'Storage' },
  { id: 'PRS-425', title: 'WKContentRuleList incremental compiler cache', status: 'todo', priority: 'Medium', area: 'Privacy' },
  { id: 'PRS-429', title: 'Continuous squircle app icon alternate picker', status: 'done', priority: 'Medium', area: 'Design' },
];

const LinearBoardPage: React.FC<{ theme: ThemeMode; accentId: AccentId }> = ({
  theme,
  accentId,
}) => {
  const [issues, setIssues] = useState<IssueItem[]>(INITIAL_ISSUES);
  const [filter, setFilter] = useState<'all' | 'in-progress' | 'done'>('all');
  const accent = getAccentActionColors(accentId, theme);

  const cycleStatus = (id: string) => {
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next: IssueItem['status'] =
          item.status === 'todo'
            ? 'in-progress'
            : item.status === 'in-progress'
              ? 'done'
              : 'todo';
        return { ...item, status: next };
      }),
    );
  };

  const visible =
    filter === 'all' ? issues : issues.filter((item) => item.status === filter);
  const doneCount = issues.filter((i) => i.status === 'done').length;

  return (
    <div className="px-5 pt-4 pb-10 space-y-5 text-[#111318] dark:text-[#F4F4F6]">
      <header className="space-y-1.5">
        <p className="text-[12px] text-[#525866] dark:text-[#A1A1AA]">
          Prism Mobile · Cycle 14
        </p>
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="text-[22px] font-semibold tracking-tight">iOS 18 Release</h1>
          <span className="text-[12px] font-mono tabular-nums text-[#525866] dark:text-[#A1A1AA]">
            {doneCount}/{issues.length} done
          </span>
        </div>
      </header>

      {/* Progress Hairline */}
      <div className="h-1.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
        <div
          className="h-full rounded-full ios-transition"
          style={{
            width: `${(doneCount / issues.length) * 100}%`,
            backgroundColor: accent.bg,
          }}
        />
      </div>

      {/* Filter Segmented Control */}
      <div className="grid grid-cols-3 p-0.5 rounded-[10px] bg-black/[0.05] dark:bg-white/[0.07]">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'in-progress', label: 'In Progress' },
            { id: 'done', label: 'Completed' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`py-1.5 text-[12px] font-medium rounded-[8px] ios-transition cursor-pointer ${
              filter === tab.id
                ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                : 'text-[#525866] dark:text-[#A1A1AA]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Interactive Issue List */}
      <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07] border-t border-b border-black/[0.06] dark:border-white/[0.07]">
        {visible.map((issue) => (
          <button
            key={issue.id}
            type="button"
            onClick={() => cycleStatus(issue.id)}
            aria-label={`Toggle status for ${issue.id}: ${issue.title}`}
            className="w-full py-3.5 text-left flex items-start gap-3 hover:opacity-85 active:opacity-70 ios-transition cursor-pointer"
          >
            <span className="mt-0.5 shrink-0" style={{ color: issue.status === 'done' ? accent.text : undefined }}>
              {issue.status === 'done' ? (
                <CircleCheck className="w-4 h-4" />
              ) : issue.status === 'in-progress' ? (
                <Clock className="w-4 h-4 text-[#A1A1AA]" />
              ) : (
                <Circle className="w-4 h-4 text-[#A1A1AA]/70" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={`text-[13.5px] font-medium leading-snug ${
                  issue.status === 'done' ? 'line-through opacity-60' : ''
                }`}
              >
                {issue.title}
              </p>
              <p className="mt-1 text-[11.5px] text-[#525866] dark:text-[#A1A1AA] font-mono">
                {issue.id} · {issue.area} · {issue.priority}
              </p>
            </div>
          </button>
        ))}
      </div>
      <p className="text-[11.5px] text-[#525866] dark:text-[#A1A1AA]">
        Tap any issue row to cycle status between Todo, In Progress, and Completed.
      </p>
    </div>
  );
};

/* 4. Minimal Typography Essay Reader */
const TypographyEssayPage: React.FC<{ theme: ThemeMode; accentId: AccentId }> = ({
  theme,
  accentId,
}) => {
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [bookmarked, setBookmarked] = useState(false);
  const accent = getAccentActionColors(accentId, theme);

  const bodySize =
    fontScale === 'sm' ? 'text-[14px]' : fontScale === 'lg' ? 'text-[17px]' : 'text-[15.5px]';

  return (
    <article className="px-6 pt-5 pb-12 space-y-6 text-[#111318] dark:text-[#F4F4F6]">
      <div className="flex items-center justify-between pb-2 border-b border-black/[0.06] dark:border-white/[0.07]">
        <span className="text-[11.5px] text-[#525866] dark:text-[#A1A1AA]">
          Reader · 4 min read
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setFontScale((s) => (s === 'lg' ? 'md' : s === 'md' ? 'sm' : 'sm'))
            }
            aria-label="Decrease text size"
            className="w-8 h-8 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] text-[11px] font-semibold cursor-pointer"
          >
            A-
          </button>
          <button
            type="button"
            onClick={() =>
              setFontScale((s) => (s === 'sm' ? 'md' : s === 'md' ? 'lg' : 'lg'))
            }
            aria-label="Increase text size"
            className="w-8 h-8 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] text-[13px] font-semibold cursor-pointer"
          >
            A+
          </button>
          <button
            type="button"
            onClick={() => setBookmarked((b) => !b)}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark essay'}
            className="w-8 h-8 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center cursor-pointer"
            style={bookmarked ? { color: accent.text } : undefined}
          >
            <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <header className="space-y-3">
        <h1 className="text-[26px] font-semibold tracking-tight leading-[1.18] text-balance">
          On Quiet Software &amp; Optical Clarity
        </h1>
        <p className="text-[12.5px] text-[#525866] dark:text-[#A1A1AA]">
          Elena Sorensen · December 2026
        </p>
      </header>

      <div className={`space-y-4 leading-[1.7] text-[#111318]/90 dark:text-[#E4E4E7]/90 ${bodySize}`}>
        <p>
          The finest handheld instruments disappear into the gesture that invokes them. On a mobile display, every unnecessary border, floating badge, or sluggish spring competes directly with the content you came to read.
        </p>
        <p>
          Moving primary navigation into the thumb zone is not a stylistic experiment; it is an acknowledgement of human anatomy. When a single frosted bar holds search, shield status, audio control, and tab switching within effortless reach, browsing becomes calm again.
        </p>
        <p>
          True speed is perceptual. A 150-millisecond deceleration curve with zero layout jitter feels faster than an unchoreographed instant jump—because the eye never loses spatial continuity.
        </p>
      </div>
    </article>
  );
};

/* 5. Design Motion Reel Video Page (with live audio playing indicator) */
const MotionReelPage: React.FC<{
  tab: BrowserTab;
  theme: ThemeMode;
  accentId: AccentId;
  onTogglePlay: () => void;
  onToggleMute: () => void;
}> = ({ tab, theme, accentId, onTogglePlay, onToggleMute }) => {
  const accent = getAccentActionColors(accentId, theme);
  const playing = tab.isAudioPlaying && !tab.isMuted;

  return (
    <div className="px-5 pt-4 pb-10 space-y-5 text-[#111318] dark:text-[#F4F4F6]">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-[11.5px] text-[#525866] dark:text-[#A1A1AA]">
            Prism Motion Studio · 60fps
          </p>
          <h1 className="text-[20px] font-semibold tracking-tight">
            Optical Refraction Reel
          </h1>
        </div>
        {playing && (
          <div className="flex items-end gap-[2.5px] h-3.5" aria-label="Audio playing">
            <span className="w-[2.5px] h-3.5 rounded-full animate-eq-1" style={{ backgroundColor: accent.text }} />
            <span className="w-[2.5px] h-3.5 rounded-full animate-eq-2" style={{ backgroundColor: accent.text }} />
            <span className="w-[2.5px] h-3.5 rounded-full animate-eq-3" style={{ backgroundColor: accent.text }} />
          </div>
        )}
      </header>

      {/* Interactive Video Canvas Preview */}
      <div className="relative rounded-[20px] overflow-hidden aspect-[4/3] bg-[#0B0C10] border border-white/[0.1] flex items-center justify-center">
        {/* Animated optical geometric prism layers */}
        <div
          className={`relative w-44 h-44 flex items-center justify-center ${
            playing ? 'animate-motion-orbit' : ''
          }`}
        >
          <div className="absolute inset-2 rounded-[28px] border border-white/20 bg-white/[0.04] backdrop-blur-md rotate-12" />
          <div className="absolute inset-6 rounded-[22px] border border-white/30 bg-white/[0.08] -rotate-12" />
          <div
            className="w-16 h-16 rounded-full opacity-35 blur-md"
            style={{ backgroundColor: accent.bg }}
          />
        </div>

        {/* Bottom Scrim & Real Controls */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={playing ? 'Pause motion reel' : 'Play motion reel'}
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: accent.bg, color: accent.ink }}
            >
              {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={tab.isMuted ? 'Unmute motion reel' : 'Mute motion reel'}
              className="w-9 h-9 rounded-full bg-white/12 text-white flex items-center justify-center cursor-pointer"
            >
              {tab.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
          <span className="text-[11px] font-mono tabular-nums text-white/80">
            {playing ? '00:42 / 01:28' : 'Paused · 00:42'}
          </span>
        </div>
      </div>

      <section className="space-y-2">
        <h2 className="text-[14px] font-semibold">Study Notes</h2>
        <p className="text-[13px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
          Demonstrates continuous squircle geometry, 165ms cubic-bezier easing, and live browser tab audio handoff into the Dynamic Island and Now Playing sheet.
        </p>
      </section>
    </div>
  );
};

/* 6. WebKit Content Rules Blog */
const WebKitBlogPage: React.FC<{
  theme: ThemeMode;
  accentId: AccentId;
  onNavigate: (pageKey: PageKey) => void;
}> = ({ theme, accentId, onNavigate }) => {
  const accent = getAccentActionColors(accentId, theme);
  return (
    <article className="px-5 pt-4 pb-10 space-y-5 text-[#111318] dark:text-[#F4F4F6]">
      <header className="space-y-2 border-b border-black/[0.06] dark:border-white/[0.08] pb-4">
        <p className="text-[12px] text-[#525866] dark:text-[#A1A1AA]">
          webkit.org · Engineering Blog
        </p>
        <h1 className="text-[23px] font-semibold tracking-tight leading-snug">
          Compiling Zero-Overhead WKContentRuleList Rulesets
        </h1>
      </header>
      <p className="text-[14px] leading-relaxed text-[#525866] dark:text-[#A1A1AA]">
        Unlike legacy JavaScript extension injectors, WebKit compiles declarative JSON blocking rules into a deterministic state machine executed directly in the network process—reducing memory footprint and preserving battery life on iPhone.
      </p>
      <button
        type="button"
        onClick={() => onNavigate('wkwebview')}
        className="text-[13px] font-medium inline-flex items-center gap-1 cursor-pointer"
        style={{ color: accent.text }}
      >
        <span>Read WKWebView API Reference</span>
        <ArrowUpRight className="w-4 h-4" />
      </button>
    </article>
  );
};

/* 7. Custom Search / URL Result View */
const CustomSearchPage: React.FC<{
  tab: BrowserTab;
  theme: ThemeMode;
  accentId: AccentId;
  onNavigate: (pageKey: PageKey) => void;
}> = ({ tab, theme, accentId, onNavigate }) => {
  const accent = getAccentActionColors(accentId, theme);
  const query = tab.query ?? tab.domain;
  const recommendations: Exclude<PageKey, 'custom-search'>[] = [
    'wkwebview',
    'github',
    'linear',
    'essay',
    'motion-reel',
  ];

  return (
    <div className="px-5 pt-4 pb-10 space-y-5 text-[#111318] dark:text-[#F4F4F6]">
      <header className="space-y-1 border-b border-black/[0.06] dark:border-white/[0.08] pb-3.5">
        <p className="text-[11.5px] font-mono text-[#525866] dark:text-[#A1A1AA] truncate">
          {tab.url}
        </p>
        <h1 className="text-[20px] font-semibold tracking-tight">
          Results for “{query}”
        </h1>
      </header>

      <div className="space-y-4">
        {recommendations.map((key) => {
          const site = SITE_CATALOG[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onNavigate(key)}
              className="w-full text-left space-y-1 py-1 hover:opacity-80 cursor-pointer"
            >
              <p className="text-[11.5px] font-mono text-[#525866] dark:text-[#A1A1AA]">
                {site.domain}
              </p>
              <p className="text-[14.5px] font-medium" style={{ color: accent.text }}>
                {site.title}
              </p>
              <p className="text-[12.5px] text-[#525866] dark:text-[#A1A1AA] leading-snug">
                {site.summary}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
