# Prism Slash Mobile — Antigravity SOP, Engineering Contracts & Requirements

> **Purpose:** Single source of truth for functional parity, visual tokens, numeric performance budgets, architectural contracts, and phase-gated acceptance criteria for building **`native-ios/`** (Swift 6 / SwiftUI / WebKit / GRDB v7 / AVFoundation) and **`native-android/`** (Kotlin 2.0+ / Jetpack Compose / AndroidX WebView / Room / Media3).
>
> **Visual Reference:** `src/` (read-only live React prototype) and `design-assets/` (19 PNG & SVG reference assets).

---

## 1. Hard Numeric Performance & Reliability Budgets

Every release candidate MUST pass all budgets below before Phase 6 sign-off. Exceeding any threshold is a **blocking regression**.

| Metric | iOS (`native-ios/`) Hard Budget | Android (`native-android/`) Hard Budget | Verification Method |
| :--- | :--- | :--- | :--- |
| **App Binary Size** | `< 20 MB` (Release `.app` / `.ipa`) | `< 18 MB` (`arm64-v8a` R8 Release APK) | `build-ios.sh` / `build-apk.sh` automated size gate |
| **Cold Launch to Interactive Start Page** | `< 400 ms` (iPhone 16 Pro / A17+ class) | `< 450 ms` (Mid-range ARM64 device / API 34+) | Instruments App Launch / `adb shell am start -W` |
| **Idle Memory (Start Page + 4 Hibernated Tabs)** | `< 100 MB` dirty footprint | `< 110 MB` PSS | Xcode Memory Graph / `adb shell dumpsys meminfo` |
| **Spotlight Local FTS Search Latency** | `< 10 ms` (10,000 indexed rows) | `< 10 ms` (10,000 indexed rows) | Unit benchmark in `DatabaseRepositoryTests` / `DatabaseFtsTest` |
| **Bar Position Switch ("Move Bar to Top")** | `0` page reloads, `<= 165 ms` settle | `0` page reloads, `<= 165 ms` settle | `WebViewRegistryTests` / `WebViewRegistryTest` + manual video continuity test |
| **Memory Leaks (WebView & JS Bridge)** | `0` `WKWebView` / `WKScriptMessageHandler` leaks | `0` `WebView` / `Activity` context leaks | Weak-reference deallocation tests (`TabMediaBridgeLeakTests`, LeakCanary/weak-ref unit test) |
| **Private Tab Persistence** | `0` rows written to SQLite/disk | `0` rows written to SQLite/disk | Post-close SQLite row-count assertion (`0` private traces) |
| **Real-Time Audio Render Allocations** | `0` heap allocations / locks on render thread | `0` heap allocations / locks on render thread | Static audit + unit render buffer stress test |

---

## 2. Visual Design Token Map (Extracted 1:1 From `src/`)

All colors, materials, radii, typography, and motion timings below are extracted directly from `src/data/catalog.ts`, `src/utils/themeHelpers.ts`, `src/index.css`, and `src/components/`.

### 2.1 Core Surface & Typography Tokens

| Token | Dark Mode (Default) | Light Mode | SwiftUI Mapping | Compose Mapping |
| :--- | :--- | :--- | :--- | :--- |
| `canvas` | `#0B0C10` | `#F7F8FA` | `Color(hex: 0x0B0C10)` / `0xF7F8FA` | `Color(0xFF0B0C10)` / `0xFFF7F8FA` |
| `frostedChrome` | `#141519` | `#FFFFFF` | `.ultraThinMaterial` + tint | Glass layer / `Color(0xFF141519)` |
| `sheetSurface` | `#121318` | `#F7F8FA` | `.ultraThinMaterial` / `.thinMaterial` | Translucent surface + blur (API 31+) |
| `elevatedCard` | `#191B22` | `#FFFFFF` | `Color(hex: 0x191B22)` / `0xFFFFFF` | `Color(0xFF191B22)` / `0xFFFFFFFF` |
| `subtleSurface` | `#23252E` | `#ECEEF2` | `Color(hex: 0x23252E)` / `0xECEEF2` | `Color(0xFF23252E)` / `0xFFECEEF2` |
| `privateCanvas` | `#0A0A0D` | `#0A0A0D` (forced dark) | `Color(hex: 0x0A0A0D)` | `Color(0xFF0A0A0D)` |
| `privateChrome` | `#121216` | `#121216` (forced dark) | `Color(hex: 0x121216)` + `0.86` blur | `Color(0xFF121216)` + `0.86f` blur |
| `privateCard` | `#17171C` | `#17171C` (forced dark) | `Color(hex: 0x17171C)` | `Color(0xFF17171C)` |
| `textPrimary` | `#F4F4F6` | `#111318` | `Color(hex: 0xF4F4F6)` / `0x111318` | `Color(0xFFF4F4F6)` / `0xFF111318` |
| `textSecondary` | `#A1A1AA` | `#525866` | `Color(hex: 0xA1A1AA)` / `0x525866` | `Color(0xFFA1A1AA)` / `0xFF525866` |
| `hairlineBorder` | `rgba(255,255,255,0.10)` | `rgba(17,19,24,0.08)` | `0.5pt–1pt` hairline stroke | `1.dp` border (`alpha = 0.10f / 0.08f`) |
| `monochromeToggleOn` | `#34C759` | `#34C759` | iOS system green when accent is `monochrome`; otherwise `accent.bg` | `Color(0xFF34C759)` when accent is `monochrome`; otherwise `accent.bg` |

### 2.2 Typography & Motion

| Property | Spec (From `src/index.css`) | iOS Implementation | Android Implementation |
| :--- | :--- | :--- | :--- |
| **UI Font** | SF Pro Display / SF Pro Text | `.system(.body, design: .default)` | `FontFamily.SansSerif` (Roboto / system crisp) |
| **Monospace (URLs / Code / Timers)** | SF Mono + `tabular-nums` | `.monospaced()` + `.monospacedDigit()` | `FontFamily.Monospace` + `fontFeatureSettings = "tnum"` |
| **Motion Curve** | `cubic-bezier(0.16, 1, 0.3, 1)` | `.timingCurve(0.16, 1.0, 0.3, 1.0, duration: 0.165)` | `tween(165, easing = CubicBezierEasing(0.16f, 1f, 0.3f, 1f))` |
| **Sheet Enter / Micro-interaction** | `135 ms – 180 ms` (zero bouncy springs) | `0.15s – 0.18s` deceleration | `150 – 180 ms` deceleration |

### 2.3 Single-Pass Glass Vibrancy Tiers

| Tier (`glassVibrancy`) | UI Label | Prototype Spec (`src/utils/themeHelpers.ts`) | iOS SwiftUI Material | Android Compose Material |
| :--- | :--- | :--- | :--- | :--- |
| `ultra-thin` (default) | `Ultra Thin` | Bar: `bg-white/74` / `dark:bg-[#141519]/74` + `backdrop-blur-2xl`; Sheet: `#F7F8FA`/88 / `#121318`/86 | `.ultraThinMaterial` | `0.76f` bar / `0.86f` sheet + `RenderEffect.createBlurEffect(24dp)` (API 31+), `0.94f` clean scrim (API 28–30) |
| `thin` | `Thin` | Bar: `bg-white/88` / `dark:bg-[#141519]/88` + `backdrop-blur-xl`; Sheet: `#F7F8FA`/94 / `#121318`/93 | `.thinMaterial` | `0.88f` bar / `0.93f` sheet + `16dp` blur (API 31+) |
| `solid` | `Solid Minimal` | Bar: `bg-white` / `dark:bg-[#16181D]`; Sheet: `#F7F8FA` / `#121318` (zero blur) | Opaque `#FFFFFF` / `#16181D` | Opaque `#FFFFFF` / `#16181D` |

### 2.4 Geometry & Safe-Area Radii

| Surface | Dimensions / Radius | Reference Screenshot |
| :--- | :--- | :--- |
| **Bottom Thumb Bar Pill** | Height `52 pt/dp`, continuous corner radius `22 pt/dp`, horizontal margin `12 pt/dp` | `design-assets/ui-dark-bottom-bar.png` |
| **Top Address Bar** | Height `44 pt/dp`, continuous corner radius `16 pt/dp`, horizontal margin `14 pt/dp` | `design-assets/ui-dark-top-bar.png` |
| **Slim Bottom Action Bar (Top Mode)** | Height `48 pt/dp` + bottom safe inset, 5 evenly spaced `40x40+` touch targets | `design-assets/ui-dark-top-bar.png` |
| **Bottom Sheets (Music / Settings)** | Top continuous corner radius `28 pt/dp`, top drag handle `36x4 pt/dp`, height `calc(100% - 56pt)` beneath Dynamic Island / status bar | `design-assets/ui-settings-move-bar.png`, `design-assets/ui-music-dynamic-island.png` |
| **Tab Grid Cards / Favorite Tiles** | `16–18 pt/dp` continuous corner radius, `1 pt/dp` hairline border | `design-assets/ui-dark-bottom-bar.png`, `design-assets/ui-light-mode.png` |
| **Dynamic Island Live Activity (iOS)** | Idle `110x32 pt`, Active `172x32 pt`, left `20x20 pt` `rx=6` artwork, right 3-bar animated equalizer | `design-assets/ui-music-dynamic-island.png` |

### 2.5 High-Contrast 5-Accent Palette Matrix (WCAG AA Play/Pause & Primary Actions)

Extracted directly from `ACCENT_PALETTES` in `src/data/catalog.ts` — guarantees crisp contrast on the Play/Pause button, Export CTA, active Space pill, and active toggles across ALL 5 palettes in both Dark and Light mode:

| Accent ID | Name | Swatch | Dark Action Fill (`darkBg`) | Dark Action Ink (`darkInk`) | Dark Text (`darkText`) | Light Action Fill (`lightBg`) | Light Action Ink (`lightInk`) | Light Text (`lightText`) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `monochrome` | Pure Monochrome | `#E4E4E7` | `#F4F4F6` | `#0B0C10` | `#F4F4F6` | `#111318` | `#FFFFFF` | `#111318` |
| `ios-blue` | iOS Blue | `#007AFF` | `#0A84FF` | `#FFFFFF` | `#409CFF` | `#007AFF` | `#FFFFFF` | `#0066D6` |
| `obsidian-cyan` | Obsidian Cyan | `#22D3EE` | `#22D3EE` | `#061419` | `#22D3EE` | `#0891B2` | `#FFFFFF` | `#0E7490` |
| `warm-titanium` | Warm Titanium | `#A69586` | `#B5A495` | `#12100E` | `#C4B5A7` | `#7A6B5D` | `#FFFFFF` | `#6E5F52` |
| `forest-emerald` | Forest Emerald | `#10B981` | `#10B981` | `#052016` | `#34D399` | `#059669` | `#FFFFFF` | `#047857` |

### 2.6 Four Original Vector Logos & Asset Map (`design-assets/`)

| Icon ID | Display Name | Visual Motif | Source Assets |
| :--- | :--- | :--- | :--- |
| `prism-slash` | Prism Slash | Two overlapping diagonal translucent glass planes | `design-assets/logo-prism-slash.svg`, `.png` |
| `kinetic-arc` | Kinetic Arc | Open precision ring with forward notch | `design-assets/logo-kinetic-arc.svg`, `.png` |
| `velo-monolith` | Velo Monolith | Folded geometric chevron ribbon | `design-assets/logo-velo-monolith.svg`, `.png` |
| `pure-aperture` | Pure Aperture | Minimal optical lens with negative space | `design-assets/logo-pure-aperture.svg`, `.png` |

Wallpapers & Album Artwork (ready in `design-assets/`):
- `wallpaper-sequoia-dark.png`, `wallpaper-sequoia-light.png`
- `album-glass-horizon.png`, `album-alabaster-light.png`, `album-optical-drift.png`, `album-midnight-silk.png`

---

## 3. Feature Parity Checklist (Prototype `src/` -> Native iOS & Android)

| # | Feature (in `src/`) | Native iOS (`native-ios/`) | Native Android (`native-android/`) |
| :--- | :--- | :--- | :--- |
| 1 | **Flagship "Move Bar to Top"** (`Bottom Bar` / `Top Bar` live miniature preview + `Move Bar to Top` toggle) | Zero-reload `WebViewRegistry` reparenting beneath Dynamic Island; slim bottom bar (`Back`, `Forward`, `Music`, `Tabs`, `Settings`) | Zero-reload `WebViewRegistry` reparenting in Compose `AndroidView`; slim bottom action bar |
| 2 | **Bottom Thumb-Zone Bar (Default)** | Floating `52pt` frosted pill: Shield (or Back when `canGoBack`), domain display (tap -> Spotlight), Reload, Music EQ, Tab Counter `[N]`, `...` Settings + horizontal swipe (`> 42pt`) & `Prev Tab` / `Next Tab` quick cycling | Floating `52dp` frosted pill with identical controls + horizontal swipe (`> 42dp`) & quick adjacent tab cycling |
| 3 | **Clean Start Page (New Tab)** | Active logo squircle, live tabular clock & greeting, frosted search pill, customizable 3-column favorite tiles (Edit/Add/Remove), compact Now Playing ambient strip | Identical layout & interactions in Jetpack Compose |
| 4 | **Tab Switcher Sheet** | `2-Col Grid` & `Compact List` toggle, bottom Spaces switcher pills (*Engineering*, *Design*, *Reading*), Private Tabs mode toggle, `+ New Tab`, Pin/Unpin, Close, live 3-bar EQ + 1-click mute | Identical sheet in Compose with smooth Grid/List switching, Space isolation, Private toggle, Pin/Unpin, Close, live EQ + mute |
| 5 | **Spotlight Quick Search Sheet** | Instant `< 10 ms` fuzzy + FTS5 ranking across Open Tabs, Favorites, History, Bookmarks, Direct URL detection, and private web search | Instant `< 10 ms` Room FTS4/FTS5 + fuzzy ranking across Open Tabs, Favorites, History, Bookmarks, Direct URL, and search |
| 6 | **Integrated Frosted Music Player** | 3 source tabs (`Ambient Focus`, `On This iPhone`, `Browser Tabs`), 4 ambient presets (*Glass Horizon* Dmaj9, *Alabaster Light* Gmaj7, *Optical Drift* Cmaj9, *Midnight Silk* Fm7) via lock-free `AVAudioEngine`, local files via `AVPlayer` (`UIDocumentPickerViewController` / Files), Browser Tabs media controller, scrubber, volume, Up Next queue | 3 source tabs (`Ambient Focus`, `On This Device`, `Browser Tabs`), same 4 ambient synth presets via lock-free `AudioTrack`, local files (`.mp3`/`.flac`/`.m4a`/`.wav`) via Media3 `ExoPlayer` (`MediaStore` / SAF picker), Browser Tabs media controller, `MediaSessionService` notification & lock-screen controls |
| 7 | **Dynamic Island / Lock-Screen Live Activity** | `ActivityKit` Dynamic Island compact leading (album art) + compact trailing (3-bar animated waveform) + `MPNowPlayingInfoCenter` | Media3 `MediaSessionService` rich media notification + lock-screen transport controls & artwork |
| 8 | **Native Ad & Tracker Shield** | Compiled C++ `WKContentRuleList` (`WKContentRuleListStore`) from `scripts/build-blocklist.mjs` | O(1) lock-free host/rule matcher inside `WebViewClient.shouldInterceptRequest` returning empty `WebResourceResponse` |
| 9 | **Smart Tab Hibernation** | Suspends idle background tabs (configurable LRU cap, e.g., keep active + 3 recent live, snapshot title/URL/scroll to SQLite & tear down idle `WKWebView`) | Identical LRU hibernation pool tearing down idle `WebView` instances via `WebView.destroy()` after saving `WebBackForwardList` metadata |
| 10 | **Native Inset Grouped Settings** | Exact sections & labels from `src/components/SettingsSheet.tsx`: `Address Bar Layout` (`Bottom Bar` / `Top Bar`, `Move Bar to Top`), `Tab Switcher Style` (`2-Col Grid` / `Compact List`), `Privacy & Speed` (`Native Ad & Tracker Shield`, `Smart Tab Hibernation`, `Private Tab Default`), `Appearance & App Icon` (`Dark` / `Light`, 5 Accents, 3 Vibrancy Tiers, 4 Alternate App Icons via `UIApplication.setAlternateIconName`) | Identical grouped settings sheet with Compose controls + 4 launcher icons via `<activity-alias>` switching (`AppIconAliasManager`) |

### 3.1 Default Seeded Start Page Favorites (From `DEFAULT_FAVORITES` in `src/data/catalog.ts`)

| ID | Label | Monogram | Domain | URL |
| :--- | :--- | :--- | :--- | :--- |
| `fav-swift` | `Swift Docs` | `SW` | `developer.apple.com` | `https://developer.apple.com/documentation/webkit/wkwebview` |
| `fav-github` | `GitHub` | `GH` | `github.com` | `https://github.com/prism-browser/prism-ios` |
| `fav-linear` | `Linear` | `LN` | `linear.app` | `https://linear.app/prism/cycle/14` |
| `fav-essays` | `Essays` | `ES` | `essays.prism.dev` | `https://essays.prism.dev/quiet-software` |
| `fav-reel` | `Motion Reel` | `MR` | `studio.prism.dev` | `https://studio.prism.dev/reel` |
| `fav-webkit` | `WebKit` | `WK` | `webkit.org` | `https://webkit.org/blog/content-rules` |

---

## 4. Mandatory Engineering Contracts (Zero Integration Traps)

### Contract A: Zero-Reload `WebViewRegistry` Reparenting

**Problem Prevented:** In SwiftUI and Jetpack Compose, conditionally branching layouts like `if barPosition == .top { VStack { TopBar(); WebView() } } else { VStack { WebView(); BottomBar() } }` changes the structural view identity, causing the framework to **destroy and recreate** the `WKWebView` / `WebView`—reloading the page, killing video/audio playback, and wiping form input.

**Mandatory Solution:**
1. **Single Persistent Registry (`WebViewRegistry`):** Own every live `WKWebView` (iOS) or `WebView` (Android) in a singleton/app-scoped dictionary keyed by `tabId: UUID` (`Map<String, WebView>` on Android), **completely outside** SwiftUI `View` structs and Compose `@Composable` functions.
2. **Single Unchanging Host Identity:** Place the WebView host ONCE in the layout tree using a stable container (`ZStack` / `Box` or top/bottom inset slots around a single non-branching `BrowserWebViewHost(tabId: activeTabId)`).
3. **Reparenting Rule:**
   - **iOS (`BrowserWebViewHost: UIViewRepresentable`):** `makeUIView` returns a persistent `UIView` container. `updateUIView` looks up `registry.webView(for: tabId)`; if `webView.superview !== container`, detach from any previous superview and pin via Auto Layout constraints to `container` — **never** call `load(_:)` unless `webView.url == nil`.
   - **Android (`BrowserWebViewHost` via `AndroidView`):** `factory` creates a `FrameLayout`. `update` looks up `registry.getOrCreate(tabId)`; if `webView.parent !== container`, call `(webView.parent as? ViewGroup)?.removeView(webView)` then `container.addView(webView, MATCH_PARENT, MATCH_PARENT)` — **never** call `loadUrl()` on recomposition.
   - **Lifecycle Note (Android):** Create every `WebView` with `MutableContextWrapper(applicationContext)` (swapping base context to current `Activity` while attached and back to `applicationContext` in `onDestroy`) so configuration changes and bar toggles cause **zero** Activity memory leaks and **zero** reloads.

### Contract B: Unified SQLite WAL + FTS5 Database Schema

Both `native-ios/` (`GRDB.swift` v7 `DatabasePool`) and `native-android/` (Room `JournalMode.WRITE_AHEAD_LOGGING`) MUST implement this exact logical schema. **Private Tabs (`isPrivate == true`) MUST NEVER write rows to any table below.**

```sql
-- 1. Isolated Browser Spaces (Seeded: engineering, design, reading)
CREATE TABLE spaces (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

-- 2. Persistent Non-Private Tabs (supports hibernation metadata)
CREATE TABLE saved_tabs (
  id TEXT PRIMARY KEY NOT NULL,
  space_id TEXT NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  domain TEXT NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  scroll_y REAL NOT NULL DEFAULT 0,
  is_hibernated INTEGER NOT NULL DEFAULT 0,
  last_active_at INTEGER NOT NULL,
  sort_order INTEGER NOT NULL
);
CREATE INDEX idx_saved_tabs_space ON saved_tabs(space_id, pinned DESC, sort_order ASC);

-- 3. Browsing History (Non-Private Only)
CREATE TABLE history_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  space_id TEXT NOT NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  domain TEXT NOT NULL,
  visit_count INTEGER NOT NULL DEFAULT 1,
  last_visited_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX idx_history_space_url ON history_entries(space_id, url);

-- 4. Full-Text Search Index (< 10 ms Spotlight Search)
-- iOS GRDB v7: FTS5 external-content virtual table synced via the 3 triggers below
-- Android Room: @Fts4(contentEntity = HistoryEntry::class) automatically generates equivalent sync triggers
CREATE VIRTUAL TABLE history_fts USING fts5(
  title,
  url,
  domain,
  content='history_entries',
  content_rowid='id',
  tokenize='unicode61 remove_diacritics 2'
);

CREATE TRIGGER history_ai AFTER INSERT ON history_entries BEGIN
  INSERT INTO history_fts(rowid, title, url, domain)
  VALUES (new.id, new.title, new.url, new.domain);
END;

CREATE TRIGGER history_ad AFTER DELETE ON history_entries BEGIN
  INSERT INTO history_fts(history_fts, rowid, title, url, domain)
  VALUES ('delete', old.id, old.title, old.url, old.domain);
END;

CREATE TRIGGER history_au AFTER UPDATE ON history_entries BEGIN
  INSERT INTO history_fts(history_fts, rowid, title, url, domain)
  VALUES ('delete', old.id, old.title, old.url, old.domain);
  INSERT INTO history_fts(rowid, title, url, domain)
  VALUES (new.id, new.title, new.url, new.domain);
END;

-- 5. Pinned Start Page Favorites & Bookmarks
CREATE TABLE bookmarks (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  domain TEXT NOT NULL,
  monogram TEXT NOT NULL,
  is_favorite INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

-- 6. Local Downloads Ledger
CREATE TABLE downloads (
  id TEXT PRIMARY KEY NOT NULL,
  filename TEXT NOT NULL,
  source_url TEXT NOT NULL,
  local_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  bytes_total INTEGER NOT NULL DEFAULT 0,
  bytes_received INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL, -- 'queued' | 'downloading' | 'completed' | 'failed'
  created_at INTEGER NOT NULL
);
```

### Contract C: Zero-Leak JS Tab Media Bridge

Allows live animated 3-bar audio equalizers and 1-click Play/Pause & Mute controls over any playing web tab (e.g., Motion Reel video) from both the Tab Switcher and the Now Playing sheet's **Browser Tabs** tab.

1. **Injected Observer Script (injected at `.atDocumentEnd` / `onPageFinished`, `< 1.5 KB` minified):**
   - Observes `play`, `pause`, `ended`, and `volumechange` events on all `<video>` and `<audio>` elements (capture phase on `document`).
   - Emits compact JSON payload `{ hasAudio: bool, isPlaying: bool, isMuted: bool, title: string }`.
   - Exposes `window.__prismMediaControl(action)` supporting `'togglePlay'`, `'mute'`, and `'unmute'`.
2. **iOS Zero-Leak Requirement:**
   - Register via `WeakScriptMessageHandler(delegate: bridge)` (`weak var delegate: WKScriptMessageHandler?`) — **never** pass `self` directly to `userContentController.add(_:name:)`.
   - On tab close or hibernation: call `webView.configuration.userContentController.removeScriptMessageHandler(forName: "prismMedia")`, `removeAllUserScripts()`, `stopLoading()`, and clear `navigationDelegate = nil`.
3. **Android Zero-Leak Requirement:**
   - Bind `@JavascriptInterface` through a `WeakReference<TabMediaBridge>` wrapper (`PrismMediaJsInterface`).
   - On tab close or hibernation: call `webView.removeJavascriptInterface("PrismMedia")`, `webView.stopLoading()`, `webView.loadUrl("about:blank")`, detach from parent `ViewGroup`, and call `webView.destroy()`.

### Contract D: Lock-Free Ambient Chord Synthesizer

Implements the 4 built-in ambient presets from `src/data/catalog.ts` & `src/utils/ambientAudio.ts`:

| Track ID | Title | Chord | Duration | Frequencies (Hz) | Lowpass Cutoff (Hz) | Artwork |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `glass-horizon` | Glass Horizon | `Dmaj9` | `284 s` | `146.83, 220.00, 277.18, 329.63, 369.99` | `640` | `album-glass-horizon.png` |
| `alabaster-light` | Alabaster Light | `Gmaj7` | `248 s` | `98.00, 146.83, 185.00, 246.94, 293.66` | `760` | `album-alabaster-light.png` |
| `optical-drift` | Optical Drift | `Cmaj9` | `312 s` | `130.81, 196.00, 246.94, 293.66, 329.63` | `700` | `album-optical-drift.png` |
| `midnight-silk` | Midnight Silk | `Fm7` | `266 s` | `87.31, 130.81, 155.56, 207.65, 261.63` | `540` | `album-midnight-silk.png` |

**Synthesis & Real-Time Rules:**
- Dual detuned oscillators per chord voice (`±5.5 cents`, alternating sine + warm triangle harmonics), routed through a smooth lowpass filter (`Q = 0.7`) modulated by a `0.14 Hz` sine LFO (`±140 Hz` breath), default volume `0.65` (`masterGain = volume * 0.22`), with `650 ms` fade-in and `220–250 ms` fade-out envelope.
- **Zero heap allocations, zero locks, zero logging** inside the audio render callback on both iOS (`AVAudioSourceNode`) and Android (`AudioTrack` PCM loop).

---

## 5. Seven-Phase Implementation Roadmap & Exit Gates

| Phase | Scope | Mandatory Exit Gate (Must Pass Before Proceeding) |
| :--- | :--- | :--- |
| **Phase 0: Scaffolds, Assets & Blocklist Pipeline** | Create `scripts/build-blocklist.mjs` (+ offline fallbacks), `native-ios/project.yml`, `.swiftlint.yml`, `native-android/` Gradle Kotlin DSL files, convert/import `design-assets/` logos & artwork into Xcode asset catalogs and Android `res/drawable`. | `node scripts/build-blocklist.mjs` succeeds offline & online; `xcodegen generate` builds empty shell cleanly; `./gradlew assembleDebug` compiles cleanly. |
| **Phase 1: Core Data, Persistence & Privacy Engine** | Implement Contract B SQLite WAL + FTS5 schema in GRDB v7 (iOS) and Room (Android); implement Space isolation, Bookmark/Favorite CRUD, History upsert, Spotlight `< 10 ms` search engine, and `WKContentRuleList` / `RequestBlockerInterceptor` ad shield. | `xcodebuild test` & `./gradlew testDebugUnitTest` pass all data, FTS `< 10 ms` benchmark, Private zero-write, and ad-blocker unit tests. |
| **Phase 2: Zero-Reload WebEngine & Tab Lifecycle** | Implement Contract A (`WebViewRegistry` + `BrowserWebViewHost`), per-Space data stores, Private ephemeral stores, Back/Forward history, Smart Tab Hibernation LRU pool, and Contract C JS Tab Media Bridge with weak references. | Unit tests verify zero reloads across bar reparenting, zero retain cycles / zero leaks on tab teardown, and accurate JS media bridge play/mute commands. |
| **Phase 3: Core Chrome, Start Page & Flagship "Move Bar to Top"** | Implement Exact Design Tokens (5 accents, Light/Dark, 3 vibrancy tiers), Bottom Thumb Bar, Top Address Bar + Slim Bottom Action Bar, Start Page (live clock, customizable 3-col Favorites, Ambient Strip), and Spotlight Quick Search sheet. | Toggling "Move Bar to Top" preserves active page/scroll/media with zero reloads; all 5 accent palettes pass WCAG AA contrast in Light & Dark modes. |
| **Phase 4: Tab Switcher, Spaces, Private Mode & Settings** | Implement 2-Col Grid & Compact List Tab Switcher, Spaces switcher pills (*Engineering*, *Design*, *Reading*), Private Tabs monochrome mode, Pin/Unpin, Close, live 3-bar EQ + 1-click mute, Native Inset Grouped Settings sheet, and 4 Alternate App Icons. | Full Space isolation, private tab ephemerality, pin ordering, Grid/List switching, and alternate icon switching verified via unit tests & simulator/emulator checks. |
| **Phase 5: Frosted Music Player, Synth, Local Audio & Live Activity** | Implement Contract D lock-free ambient synth (4 chords), local audio file playback (`AVPlayer` / Media3 `ExoPlayer`), Browser Tabs media tab, Now Playing sheet (scrubber, volume, Up Next), iOS `ActivityKit` Dynamic Island + `MPNowPlayingInfoCenter`, and Android `MediaSessionService`. | Audio plays smoothly with zero render-thread allocations; Dynamic Island (iOS) & Media3 notification (Android) stay synchronized on play/pause/skip/seek. |
| **Phase 6: Hardening, Size/RAM Audit & Release Packaging** | Run full leak audits, cold-launch & RAM profiling, `build-ios.sh` (`< 20 MB`) & `build-apk.sh` (`< 18 MB`), strict lint (`swiftlint --strict`, `ktlintCheck`, `detekt`), and side-by-side visual parity diff against `design-assets/ui-*.png`. | All hard budgets in §1 pass, zero compiler warnings under Swift 6 strict concurrency, zero lint/detekt errors, and 100% tests green. |

---

## 6. Final Definition of Done (DoD)

- [ ] `src/` is 100% unmodified (`git diff src/` is empty).
- [ ] `node scripts/build-blocklist.mjs` generates valid iOS & Android blocklists both online and offline.
- [ ] `cd native-ios && swiftlint lint --strict` passes with 0 warnings/errors.
- [ ] `cd native-ios && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO` passes 100%.
- [ ] `cd native-android && ./gradlew ktlintCheck detekt testDebugUnitTest` passes 100%.
- [ ] `native-ios/scripts/build-ios.sh` outputs a Release app bundle `< 20 MB`.
- [ ] `native-android/scripts/build-apk.sh` outputs an `arm64-v8a` Release APK `< 18 MB`.
- [ ] Flagship **"Move Bar to Top"** switches bar position smoothly (`165 ms`) with **zero** webpage reload or media interruption on both iOS and Android.
- [ ] All 4 ambient presets, local audio playback, Browser Tabs mute/play, Dynamic Island Live Activity (iOS), and Media3 lock-screen player (Android) operate seamlessly.
- [ ] Visual parity verified side-by-side against all 5 UI reference screenshots in `design-assets/`.
