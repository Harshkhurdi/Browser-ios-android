# Prism Slash Mobile — Antigravity Phased Prompt Engine

> **How to Use:** Copy and paste **one prompt at a time** into Antigravity, starting with **Prompt 0**. Wait for the hard **STOP for review** and verify green test/lint gates before pasting the next prompt. Never run two phases in one session.

---

## Prompt 0 — Phase 0: Scaffolds, Asset Ingestion & Blocklist Pipeline

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Read OPEN_SOURCE_STACK_AND_SETUP.md and ANTIGRAVITY_SOP_AND_REQUIREMENTS.md in full before making any edits.

SCOPE — PHASE 0 ONLY (Scaffolds, Assets & Shared Blocklist Compiler):
Keep `src/` and `design-assets/` strictly READ-ONLY. Do NOT implement Phase 1+ business logic yet.

Execute Phase 0 using disjoint Neon (high) subagents per AGENT.md §3–§4:
- Wave 1 (Parallel):
  1. `Shared-Privacy-Data`: Build `scripts/build-blocklist.mjs` (Node 20+ ESM, $0 dependencies) fetching EasyList + EasyPrivacy + Peter Lowe's list and compiling BOTH `native-ios/PrismSlash/Resources/Blocklists/content-rules.json` (valid WebKit WKContentRuleList JSON) AND `native-android/app/src/main/assets/blocklists/domains.txt` + `rules.json`, with committed offline fallback files (`fallback-rules.json` and `fallback-domains.txt`) so builds succeed air-gapped.
  2. `iOS-SwiftUI-Media`: Populate `native-ios/PrismSlash/Resources/Assets.xcassets/` from `design-assets/` (all 4 app icons via `resvg` or exact PNGs for `AppIcon`, `KineticArcIcon`, `VeloMonolithIcon`, `PureApertureIcon`, plus the 2 Sequoia wallpapers and 4 square album covers), and create minimal bootable `native-ios/PrismSlashLiveActivity/PrismSlashLiveActivityBundle.swift` + `native-ios/PrismSlashLiveActivity/Info.plist`.
  3. `Android-Compose-Media`: Populate `native-android/app/src/main/res/` from `design-assets/` (vector/drawable adaptive icons for all 4 logos, 2 wallpapers, and 4 album covers).
  4. `QA-Perf`: Create `native-ios/.swiftlint.yml`, `native-ios/.swiftformat`, `native-ios/scripts/build-ios.sh` (chmod +x), `native-ios/PrismSlashTests/SmokeTests.swift`, `native-android/detekt.yml`, `native-android/scripts/build-apk.sh` (chmod +x), and `native-android/app/src/test/java/dev/prismslash/android/SmokeTest.kt` matching OPEN_SOURCE_STACK_AND_SETUP.md.
- Wave 2 (Main Worker):
  - Create `native-ios/project.yml` (with SWIFT_VERSION 6.0, SWIFT_STRICT_CONCURRENCY complete, GRDB.swift from 7.0.0, GENERATE_INFOPLIST_FILE: YES on PrismSlashTests, NSAllowsArbitraryLoads: true, free local signing) and minimal bootable `native-ios/PrismSlash/App/PrismSlashApp.swift`.
  - Create `native-android/settings.gradle.kts`, root `build.gradle.kts`, `gradle.properties` (`ksp.useKSP2=false`), `app/build.gradle.kts` (Kotlin 2.0.21, AGP 8.7.3, KSP 2.0.21-1.0.28, arm64-v8a split + R8 + Room + Media3 + WebKit), `app/proguard-rules.pro`, `AndroidManifest.xml`, and minimal `PrismSlashApplication.kt` + `MainActivity.kt`.

EXIT GATE (RUN & REPORT OUTPUT):
1. `node scripts/build-blocklist.mjs`
2. `cd native-ios && xcodegen generate && swiftlint lint --strict && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO`
3. `cd native-android && ./gradlew ktlintCheck detekt assembleDebug testDebugUnitTest`
4. Verify `git diff src/` is empty.

STOP after reporting Phase 0 verification results and wait for my approval before Phase 1.
```

---

## Prompt 1 — Phase 1: Core Data (SQLite WAL + FTS5) & Native Ad/Tracker Shield

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Follow ANTIGRAVITY_SOP_AND_REQUIREMENTS.md (Contract B + Privacy Requirements).

SCOPE — PHASE 1 ONLY (Core Data Persistence, <10 ms FTS Search & Ad/Tracker Blocker):
Keep `src/` and `design-assets/` strictly READ-ONLY.

Execute Phase 1 in parallel waves per AGENT.md §3–§4:
- Wave 1 (Parallel):
  1. `Shared-Privacy-Data`:
     - iOS (`native-ios/PrismSlash/Core/Data/`): Implement `GRDB.swift` v7 `DatabasePool` (WAL mode) with Contract B tables (`spaces`, `saved_tabs`, `history_entries`, `history_fts` FTS5 + sync triggers, `bookmarks`, `downloads`), strict Swift 6 `Sendable` models, default Space seeding (*Engineering*, *Design*, *Reading*), default 6 Favorites matching `src/data/catalog.ts`, zero-write Private Tab guard, and `< 10 ms` `SpotlightSearchService`.
     - Android (`native-android/app/src/main/java/dev/prismslash/android/core/data/`): Implement Room database (`JournalMode.WRITE_AHEAD_LOGGING`) with matching Contract B entities, DAOs (`Flow<T>` + `suspend`), FTS index, Space & Favorite seeding, zero-write Private Tab guard, and `< 10 ms` `SpotlightSearchEngine`.
  2. `iOS-WebKit-Core`: Implement `ContentBlockerManager.swift` compiling `content-rules.json` (with `fallback-rules.json` fallback) into `WKContentRuleListStore` with toggleable enabled state and blocked-request tracking.
  3. `Android-WebView-Core`: Implement `RequestBlockerInterceptor.kt` loading `domains.txt` + `rules.json` into an immutable, lock-free O(1) lookup set swapped via `AtomicReference` for `WebViewClient.shouldInterceptRequest` (returning empty 204 `WebResourceResponse` when blocked).
- Wave 2 (`QA-Perf`):
  - Add `DatabaseRepositoryTests.swift` & `ContentBlockerTests.swift` (iOS) and `DatabaseFtsTest.kt` & `RequestBlockerTest.kt` (Android) covering: CRUD, Space isolation, Private Tab zero-write assertion, 10,000-row FTS search `< 10 ms` benchmark, and ad/tracker blocking accuracy.
- Wave 3 (Main Worker): Wire repositories into `AppDependencies.swift` and `PrismSlashApplication.kt`.

EXIT GATE (RUN & REPORT OUTPUT):
1. `cd native-ios && xcodegen generate && swiftlint lint --strict && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO`
2. `cd native-android && ./gradlew ktlintCheck detekt testDebugUnitTest`
3. Report measured 10,000-row FTS query latency on both platforms (must be `< 10 ms`).

STOP after reporting Phase 1 results and wait for my approval before Phase 2.
```

---

## Prompt 2 — Phase 2: Zero-Reload WebEngine, Space Isolation, Hibernation & JS Media Bridge

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Follow ANTIGRAVITY_SOP_AND_REQUIREMENTS.md (Contracts A & C).

SCOPE — PHASE 2 ONLY (Zero-Reload WebViewRegistry, Tab Lifecycle & JS Tab Media Bridge):
Keep `src/` and `design-assets/` strictly READ-ONLY.

Execute Phase 2 in parallel waves per AGENT.md §3–§4:
- Wave 1 (Parallel):
  1. `iOS-WebKit-Core` (`native-ios/PrismSlash/Core/WebKit/`):
     - `WebViewRegistry.swift` + `BrowserWebViewHost.swift` (Contract A: single persistent `WKWebView` pool per tabId, reparenting across bar position changes with zero reloads).
     - `SpaceDataStoreManager.swift` (isolated persistent `WKWebsiteDataStore(forIdentifier:)` per Space UUID + `.nonPersistent()` for Private Tabs).
     - `WeakScriptMessageHandler.swift` + `TabMediaBridge.swift` (Contract C: `< 1.5 KB` injected observer for `<video>`/`<audio>` play/pause/mute state + `window.__prismMediaControl(...)`, strict unregister on close/hibernation).
     - `TabHibernationManager.swift` (LRU hibernation keeping active + 3 recent live tabs, saving title/URL/scroll to GRDB before tearing down idle `WKWebView`s).
  2. `Android-WebView-Core` (`native-android/app/src/main/java/dev/prismslash/android/core/webview/`):
     - `WebViewRegistry.kt` + `BrowserWebViewHost.kt` (Contract A: `MutableContextWrapper(applicationContext)` + `FrameLayout` reparenting in Compose `AndroidView` with zero reloads and zero Activity leaks).
     - `SpaceStorageManager.kt` (per-Space WebView data/cookie isolation + Private incognito cookie clearing & zero cache/history storage).
     - `TabMediaBridge.kt` (Contract C: weak-referenced `@JavascriptInterface` + clean `removeJavascriptInterface` & `webView.destroy()` on close/hibernation).
     - `TabHibernationManager.kt` (matching LRU hibernation pool).
- Wave 2 (`QA-Perf`):
  - Add `WebViewRegistryTests.swift` & `TabMediaBridgeLeakTests.swift` (weak-reference nil check after closing tab) and `WebViewRegistryTest.kt` (zero-reload reparenting + leak/teardown check).
- Wave 3 (Main Worker): Integrate registries into `AppDependencies.swift` and `MainActivity.kt`.

EXIT GATE (RUN & REPORT OUTPUT):
1. `cd native-ios && xcodegen generate && swiftlint lint --strict && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO`
2. `cd native-android && ./gradlew ktlintCheck detekt testDebugUnitTest`
3. Explicitly confirm zero-reload reparenting and zero weak-reference leaks passed on both platforms.

STOP after reporting Phase 2 results and wait for my approval before Phase 3.
```

---

## Prompt 3 — Phase 3: Design System, Core Chrome, Start Page & Flagship "Move Bar to Top"

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Follow ANTIGRAVITY_SOP_AND_REQUIREMENTS.md §2 (Exact Tokens from `src/`) and reference `design-assets/ui-dark-bottom-bar.png`, `design-assets/ui-dark-top-bar.png`, and `design-assets/ui-light-mode.png`.

SCOPE — PHASE 3 ONLY (Design Tokens, Start Page, Bottom/Top Chrome & Spotlight Quick Search):
Keep `src/` and `design-assets/` strictly READ-ONLY.

Execute Phase 3 in parallel waves per AGENT.md §3–§4:
- Wave 1 (Parallel):
  1. `iOS-SwiftUI-Media`:
     - `Core/Theme/DesignTokens.swift` + `ThemeStore.swift` (Dark `#0B0C10` / Light `#F7F8FA`, 5 high-contrast accent palettes, 3 vibrancy tiers, `165 ms` `cubic-bezier(0.16, 1, 0.3, 1)` motion curve).
     - `UI/Chrome/`: `BrowserRootView.swift` (single unchanging `BrowserWebViewHost` per Contract A!), `BottomThumbBarView.swift` (`52pt` frosted pill: Shield/Back, domain, Reload, Music EQ, Tab Counter `[N]`, `...` Settings + horizontal swipe tab cycling), `TopAddressBarView.swift` + `SlimBottomActionBar.swift`, `EqualizerView.swift`.
     - `UI/StartPage/`: `StartPageView.swift`, `FavoritesGridView.swift` (customizable 3-col tiles with Edit/Add/Remove), `AmbientStripView.swift`.
     - `UI/Sheets/SpotlightSearchSheet.swift` (instant `< 10 ms` fuzzy + FTS5 filtering across open tabs, favorites, history, direct URLs, and private search).
  2. `Android-Compose-Media`:
     - Implement exact Compose 1:1 parity under `core/theme/`, `ui/chrome/`, `ui/startpage/`, and `ui/sheets/SpotlightSearchSheet.kt` using `CubicBezierEasing(0.16f, 1f, 0.3f, 1f)` (`165 ms`), single-pass translucent glass (`RenderEffect` on API 31+ / crisp fallback API 28–30), and single unchanging `BrowserWebViewHost`.
- Wave 2 (`QA-Perf`): Add unit tests verifying all 5 accent palettes WCAG AA contrast pairings, URL vs search query resolution, and bar-position toggle state preservation.
- Wave 3 (Main Worker): Wire `BrowserRootView` in `PrismSlashApp.swift` and `BrowserRootScreen` in `MainActivity.kt`.

EXIT GATE (RUN & REPORT OUTPUT):
1. `cd native-ios && xcodegen generate && swiftlint lint --strict && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO`
2. `cd native-android && ./gradlew ktlintCheck detekt testDebugUnitTest`

STOP after reporting Phase 3 results and wait for my approval before Phase 4.
```

---

## Prompt 4 — Phase 4: Tab Switcher, Isolated Spaces, Private Mode, Settings & Alternate Icons

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Follow ANTIGRAVITY_SOP_AND_REQUIREMENTS.md §2–§3 and reference `design-assets/ui-settings-move-bar.png` and `src/components/TabSwitcherSheet.tsx` + `src/components/SettingsSheet.tsx`.

SCOPE — PHASE 4 ONLY (Tab Switcher, Spaces, Private Tabs, Settings Sheet & 4 App Icons):
Keep `src/` and `design-assets/` strictly READ-ONLY.

Execute Phase 4 in parallel waves per AGENT.md §3–§4:
- Wave 1 (Parallel):
  1. `iOS-SwiftUI-Media`:
     - `UI/Sheets/TabSwitcherSheet.swift` (2-Col Frosted Card Grid & Compact List toggle, bottom Spaces pills *Engineering* / *Design* / *Reading*, Private Tabs darkened monochrome mode, `+ New Tab`, Pin/Unpin, Close, live 3-bar EQ + 1-click mute).
     - `UI/Sheets/SettingsSheet.swift` (native iOS inset grouped layout: flagship "Move Bar to Top" miniature live preview + toggle, Tab Switcher style, Ad Shield, Smart Tab Hibernation, Private Tab Default, Light/Dark, 5 Accent Palettes, 3 Glass Vibrancy tiers, 4 App Icons).
     - `Core/Theme/AppIconManager.swift` (`UIApplication.shared.setAlternateIconName` for Prism Slash, Kinetic Arc, Velo Monolith, Pure Aperture).
  2. `Android-Compose-Media`:
     - `ui/sheets/TabSwitcherSheet.kt` (exact Compose parity with Grid/List, Spaces pills, Private mode, Pin/Unpin, Close, live EQ + mute).
     - `ui/sheets/SettingsSheet.kt` (exact grouped settings sheet with flagship "Move Bar to Top" live preview + toggle and all privacy/appearance controls).
     - `core/theme/AppIconAliasManager.kt` (switching 4 `<activity-alias>` launcher icons cleanly via `PackageManager`).
- Wave 2 (`QA-Perf`): Add unit tests for Space isolation, pinned tab ordering, closing last tab auto-spawning Start Page, Private zero-persistence, and Grid/List toggle persistence.
- Wave 3 (Main Worker): Register `<activity-alias>` entries in `AndroidManifest.xml`, verify `CFBundleAlternateIcons` in `project.yml`, and wire sheets into `BrowserRootView` / `BrowserRootScreen`.

EXIT GATE (RUN & REPORT OUTPUT):
1. `cd native-ios && xcodegen generate && swiftlint lint --strict && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO`
2. `cd native-android && ./gradlew ktlintCheck detekt testDebugUnitTest`

STOP after reporting Phase 4 results and wait for my approval before Phase 5.
```

---

## Prompt 5 — Phase 5: Frosted Music Player, Lock-Free Synth, Local Audio & Dynamic Island / Media3

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Follow ANTIGRAVITY_SOP_AND_REQUIREMENTS.md (Contract D) and reference `design-assets/ui-music-dynamic-island.png`, `src/components/NowPlayingSheet.tsx`, and `src/utils/ambientAudio.ts`.

SCOPE — PHASE 5 ONLY (Ambient Synth, Local Audio, Browser Tabs Media Control, Dynamic Island & Media3):
Keep `src/` and `design-assets/` strictly READ-ONLY.

Execute Phase 5 in parallel waves per AGENT.md §3–§4:
- Wave 1 (Parallel):
  1. `iOS-SwiftUI-Media`:
     - `Core/Audio/AmbientSynthEngine.swift` (Contract D: lock-free, zero-allocation `AVAudioSourceNode` rendering the 4 exact chords *Glass Horizon* Dmaj9, *Alabaster Light* Gmaj7, *Optical Drift* Cmaj9, *Midnight Silk* Fm7 with `0.14 Hz` LFO lowpass breath & smooth attack/release).
     - `Core/Audio/LocalAudioPlayer.swift` (`AVPlayer` + Files picker for `.mp3`/`.flac`/`.m4a`/`.wav`), `MediaSessionCoordinator.swift` (`AVAudioSession` playback + `MPNowPlayingInfoCenter` + `MPRemoteCommandCenter`), `LiveActivityManager.swift`.
     - `PrismSlashLiveActivity/NowPlayingLiveActivity.swift` (`ActivityKit` Dynamic Island compact leading artwork + compact trailing 3-bar waveform + expanded lock-screen controls).
     - `UI/Sheets/NowPlayingSheet.swift` (3 source tabs: Ambient Focus, On This iPhone, Browser Tabs; scrubber, high-contrast Play/Pause across all 5 accents, volume slider, Up Next queue).
  2. `Android-Compose-Media`:
     - `core/audio/AmbientSynthEngine.kt` (Contract D: lock-free, zero-allocation `AudioTrack` low-latency PCM thread rendering the exact 4 chords).
     - `core/audio/PrismMediaService.kt` (AndroidX Media3 `MediaSessionService` + `ExoPlayer` for local `.mp3`/`.flac`/`.m4a`/`.wav` + lock-screen & notification transport controls + artwork) + `MediaControllerBridge.kt`.
     - `ui/sheets/NowPlayingSheet.kt` (exact Compose parity with all 3 source tabs, high-contrast Play/Pause, scrubber, volume, Up Next queue, and live Browser Tabs mute/play).
- Wave 2 (`QA-Perf`): Add `AmbientSynthTests.swift` and `AmbientSynthTest.kt` verifying exact chord frequencies, zero NaN/clipping across 10 seconds of PCM rendering, and track cycling/scrubber math.
- Wave 3 (Main Worker): Verify `PrismSlashLiveActivity` embedding in `project.yml` and `PrismMediaService` + `FOREGROUND_SERVICE_MEDIA_PLAYBACK` in `AndroidManifest.xml`.

EXIT GATE (RUN & REPORT OUTPUT):
1. `cd native-ios && xcodegen generate && swiftlint lint --strict && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO`
2. `cd native-android && ./gradlew ktlintCheck detekt testDebugUnitTest`

STOP after reporting Phase 5 results and wait for my approval before Phase 6.
```

---

## Prompt 6 — Phase 6: Final Hardening, Performance Budgets, Leak Audit & Release Packaging

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Run the final Phase 6 audit against EVERY hard numeric budget in ANTIGRAVITY_SOP_AND_REQUIREMENTS.md §1 and §6.

SCOPE — PHASE 6 ONLY (Hardening, Packaging & Release Sign-Off):
Keep `src/` and `design-assets/` strictly READ-ONLY.

Execute Phase 6:
1. Dispatch `QA-Perf` to run:
   - `node scripts/build-blocklist.mjs`
   - `./native-ios/scripts/build-ios.sh` (verifies SwiftLint strict, `xcodebuild test`, Release build, and `< 20 MB` bundle size)
   - `./native-android/scripts/build-apk.sh` (verifies `ktlintCheck`, `detekt`, `testDebugUnitTest`, R8 `arm64-v8a` Release APK, and `< 18 MB` size)
   - Full leak & FTS `< 10 ms` benchmark report + side-by-side checklist audit against all 5 UI screenshots in `design-assets/`.
2. If any budget, test, or lint check fails, dispatch targeted surgical fixes ONLY to the owning specialist per AGENT.md §6, then re-run ALL gates until 100% green.
3. Verify `git diff src/` is completely empty and `design-assets/` contains only its original PNG/SVG files.

Output a concise Final Release Audit Table mapping every budget in ANTIGRAVITY_SOP_AND_REQUIREMENTS.md §1 to its measured result, then STOP for final sign-off.
```

---

## Utility Prompt A — Surgical Bug-Fix (Use Anytime Between Phases)

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Perform a SURGICAL BUG-FIX ONLY.

BUG REPORT:
- Platform(s): [iOS / Android / Both]
- Symptom: [Describe exact observed behavior]
- Expected Behavior: [Reference exact prototype behavior in `src/` or contract in `ANTIGRAVITY_SOP_AND_REQUIREMENTS.md`]

RULES:
1. Keep `src/` and `design-assets/` strictly READ-ONLY.
2. Identify the single owning specialist in AGENT.md §3 and dispatch a scoped 6-field brief touching ONLY the affected files.
3. Add or update a regression unit test in `PrismSlashTests/` and/or `app/src/test/` that fails before the fix and passes after.
4. Re-run `cd native-ios && swiftlint lint --strict && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO` (for iOS changes) and/or `cd native-android && ./gradlew ktlintCheck detekt testDebugUnitTest` (for Android changes) and report exact output.
5. STOP after reporting the verified fix.
```

---

## Utility Prompt B — Visual Parity Audit Against Prototype Screenshots

```text
Activate AGENT.md as Main Worker (Neon (xhigh)). Run a strict VISUAL PARITY AUDIT comparing `native-ios/` and `native-android/` against `design-assets/ui-dark-bottom-bar.png`, `design-assets/ui-settings-move-bar.png`, `design-assets/ui-dark-top-bar.png`, `design-assets/ui-music-dynamic-island.png`, and `design-assets/ui-light-mode.png`.

AUDIT CHECKLIST:
1. Surface hex parity: Dark (`#0B0C10` canvas, `#141519` frosted chrome, `#F4F4F6`/`#A1A1AA` ink) and Light (`#F7F8FA` canvas, `#FFFFFF` sheets, `#111318`/`#525866` ink).
2. High-contrast Play/Pause & CTA ink across all 5 accent palettes (`monochrome`, `ios-blue`, `obsidian-cyan`, `warm-titanium`, `forest-emerald`) in BOTH Dark and Light modes.
3. Radii & spacing parity: `52pt/dp` bottom pill (`rx=22`), `44pt/dp` top bar (`rx=16`), `28pt/dp` sheet top corners, crisp `1pt/dp` hairline borders, single-pass frosted glass, and `165 ms` `cubic-bezier(0.16, 1, 0.3, 1)` transitions (zero bouncy springs).
4. Dynamic Island / Status Bar safe-area clearance above all sheets (`>= 54pt`).
5. Dispatch surgical fixes to `iOS-SwiftUI-Media` / `Android-Compose-Media` for any drift, re-run `cd native-ios && swiftlint lint --strict && xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO` and `cd native-android && ./gradlew ktlintCheck detekt testDebugUnitTest`, and STOP with a concise diff report.
```
