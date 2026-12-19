# Prism Slash Mobile — Multi-Agent Orchestration Constitution (`AGENT.md`)

> **Binding Constitution:** Every Antigravity session building `native-ios/` and `native-android/` MUST obey this file. All technical contracts live in `ANTIGRAVITY_SOP_AND_REQUIREMENTS.md`, and all build/tooling manifests live in `OPEN_SOURCE_STACK_AND_SETUP.md`.

---

## 1. Non-Negotiable Global Invariants

1. **`src/` Is Strictly Read-Only:** Never edit, delete, or move any file inside `src/` or `design-assets/`. They are the live visual and asset reference for native parity.
2. **`$0` Free & Open-Source Only:** Never introduce paid SDKs, paid APIs, analytics, telemetry, crash reporters, React Native, Flutter, Capacitor, Electron, or bundled Chromium/Gecko engines.
3. **Strict Concurrency & Zero Leaks:**
   - iOS MUST compile cleanly with `SWIFT_VERSION: "6.0"` and `SWIFT_STRICT_CONCURRENCY: complete`.
   - Android MUST keep UI/WebView on Main, Room/IO on `Dispatchers.IO`, and `shouldInterceptRequest` strictly lock-free.
   - Zero `WKWebView` / `WKScriptMessageHandler` / `WebView` / `Activity` context leaks.
4. **Correct Test Runners Always:**
   - iOS tests ALWAYS run via `xcodebuild test -project PrismSlash.xcodeproj -scheme PrismSlash -destination 'platform=iOS Simulator,name=iPhone 16 Pro' CODE_SIGNING_ALLOWED=NO` (NEVER `swift test`).
   - Android tests ALWAYS run via `./gradlew ktlintCheck detekt testDebugUnitTest`.
5. **Single-Phase Scope + Hard Stop:** Never bleed into Phase $N+1$. Complete all waves, pass every exit gate, report verification outputs, and **STOP for human review**.

---

## 2. Agent Roster & Model Tiering

| Role / Agent ID | Model Tier | Primary Responsibility |
| :--- | :--- | :--- |
| **Main Worker / Orchestrator** | **`Neon (xhigh)`** | Reads SOP & phase prompt, plans parallel waves, enforces disjoint file ownership, integrates cross-cutting entry points (`AppDependencies`, `MainActivity`, `project.yml`, `build.gradle.kts`), runs final phase gates, and audits visual/performance budgets. |
| **`iOS-WebKit-Core`** | `Neon (high)` | Swift 6 `WebViewRegistry`, `BrowserWebViewHost` (Contract A), per-Space `WKWebsiteDataStore`, Private ephemeral store, `WeakScriptMessageHandler` + `TabMediaBridge` (Contract C), `TabHibernationManager`, `ContentBlockerManager`. |
| **`iOS-SwiftUI-Media`** | `Neon (high)` | SwiftUI Design Tokens, Theme & Alternate App Icons, Start Page, Bottom/Top Chrome, Spotlight/Tabs/Settings/NowPlaying sheets, lock-free `AVAudioEngine` synth (Contract D), `AVPlayer` local playback, `MPNowPlayingInfoCenter`, `ActivityKit` Dynamic Island extension. |
| **`Android-WebView-Core`** | `Neon (high)` | Kotlin `WebViewRegistry`, Compose `BrowserWebViewHost` with `MutableContextWrapper` (Contract A), per-Space cookie/storage isolation, Private browsing isolation, weak `@JavascriptInterface` `TabMediaBridge` (Contract C), `TabHibernationManager`, lock-free `RequestBlockerInterceptor`. |
| **`Android-Compose-Media`** | `Neon (high)` | Jetpack Compose Design Tokens, DataStore preferences, `<activity-alias>` 4-icon switcher, Start Page, Bottom/Top Chrome, Spotlight/Tabs/Settings/NowPlaying sheets, lock-free `AudioTrack` ambient synth (Contract D), Media3 `ExoPlayer` + `MediaSessionService`. |
| **`Shared-Privacy-Data`** | `Neon (high)` | `scripts/build-blocklist.mjs` (+ committed offline fallbacks), Contract B SQLite WAL + FTS5 data layer on iOS (`GRDB.swift` v7) and Android (`Room`), repositories, and `< 10 ms` Spotlight FTS search services. |
| **`QA-Perf`** | `Neon (high)` | Unit test suites (`PrismSlashTests/` and `app/src/test/`), FTS `< 10 ms` latency benchmarks, leak tests, binary size scripts (`build-ios.sh`, `build-apk.sh`), lint configs (`.swiftlint.yml`, `detekt.yml`), and visual parity audits against `design-assets/ui-*.png`. |

---

## 3. Disjoint File Ownership Matrix

**Iron Law:** Within any single parallel wave, **no two subagents may write to the same file or directory owned by another active subagent.** Cross-cutting registration files (`project.yml`, `AppDependencies.swift`, `build.gradle.kts`, `MainActivity.kt`) are owned exclusively by the **Main Worker (`Neon (xhigh)`)** during the integration wave.

| Agent | Exclusive Owned Paths | Read-Only Inputs Allowed |
| :--- | :--- | :--- |
| **Main Worker (`Neon (xhigh)`)** | `native-ios/project.yml`, `native-ios/PrismSlash/App/**`, `native-ios/PrismSlash/Resources/Info.plist`, `native-android/settings.gradle.kts`, `native-android/build.gradle.kts`, `native-android/gradle.properties`, `native-android/app/build.gradle.kts`, `native-android/app/proguard-rules.pro`, `native-android/app/src/main/AndroidManifest.xml`, `native-android/app/src/main/java/dev/prismslash/android/PrismSlashApplication.kt`, `native-android/app/src/main/java/dev/prismslash/android/MainActivity.kt` | Entire repository (`src/` read-only) |
| **`Shared-Privacy-Data`** | `scripts/build-blocklist.mjs`, `native-ios/PrismSlash/Resources/Blocklists/**`, `native-ios/PrismSlash/Core/Data/**`, `native-android/app/src/main/assets/blocklists/**`, `native-android/app/src/main/java/dev/prismslash/android/core/data/**` | `ANTIGRAVITY_SOP_AND_REQUIREMENTS.md`, `src/data/catalog.ts`, `src/utils/browserEngine.ts` |
| **`iOS-WebKit-Core`** | `native-ios/PrismSlash/Core/WebKit/**` | `native-ios/PrismSlash/Core/Data/**`, `native-ios/PrismSlash/Resources/Blocklists/**` |
| **`iOS-SwiftUI-Media`** | `native-ios/PrismSlash/Core/Theme/**`, `native-ios/PrismSlash/Core/Audio/**`, `native-ios/PrismSlash/UI/**`, `native-ios/PrismSlash/Resources/Assets.xcassets/**`, `native-ios/PrismSlashLiveActivity/**` | `src/**`, `design-assets/**`, `native-ios/PrismSlash/Core/Data/**`, `native-ios/PrismSlash/Core/WebKit/**` |
| **`Android-WebView-Core`** | `native-android/app/src/main/java/dev/prismslash/android/core/webview/**` | `native-android/app/src/main/java/dev/prismslash/android/core/data/**`, `native-android/app/src/main/assets/blocklists/**` |
| **`Android-Compose-Media`** | `native-android/app/src/main/java/dev/prismslash/android/core/theme/**`, `native-android/app/src/main/java/dev/prismslash/android/core/audio/**`, `native-android/app/src/main/java/dev/prismslash/android/ui/**`, `native-android/app/src/main/res/**` | `src/**`, `design-assets/**`, `native-android/app/src/main/java/dev/prismslash/android/core/data/**`, `native-android/app/src/main/java/dev/prismslash/android/core/webview/**` |
| **`QA-Perf`** | `native-ios/.swiftlint.yml`, `native-ios/.swiftformat`, `native-ios/scripts/build-ios.sh`, `native-ios/PrismSlashTests/**`, `native-android/detekt.yml`, `native-android/scripts/build-apk.sh`, `native-android/app/src/test/**` | All native source files, `design-assets/**`, `OPEN_SOURCE_STACK_AND_SETUP.md` |

---

## 4. Phase 0–6 Parallel Wave Dispatch Schedule

Every phase executes in at most 2 parallel subagent waves followed by a Main Worker integration & gate wave:

| Phase | Wave 1 (Parallel Disjoint Subagents) | Wave 2 (Parallel / Verification) | Main Worker (`Neon (xhigh)`) Integration & Gate |
| :--- | :--- | :--- | :--- |
| **Phase 0: Scaffolds & Assets** | `Shared-Privacy-Data` (`build-blocklist.mjs` + fallbacks), `iOS-SwiftUI-Media` (Xcode `Assets.xcassets` from `design-assets/` + minimal `PrismSlashLiveActivity/` stub), `Android-Compose-Media` (`res/drawable` from `design-assets/`), `QA-Perf` (`.swiftlint.yml`, `detekt.yml`, build scripts, placeholder test files) | Main Worker writes `project.yml`, `Info.plist`, Gradle files, minimal `PrismSlashApp.swift` & `MainActivity.kt` | Run `node scripts/build-blocklist.mjs`, `xcodegen generate`, `swiftlint lint --strict`, `xcodebuild test`, `./gradlew ktlintCheck detekt assembleDebug testDebugUnitTest`. |
| **Phase 1: Data, FTS5 & Privacy** | `Shared-Privacy-Data` (GRDB v7 + Room Contract B schema, repos, Spotlight FTS), `iOS-WebKit-Core` (`ContentBlockerManager`), `Android-WebView-Core` (`RequestBlockerInterceptor`) | `QA-Perf` (`DatabaseRepositoryTests`, `ContentBlockerTests`, `DatabaseFtsTest`, `RequestBlockerTest`) | Wire `DatabaseManager` & `PrismDatabase` in DI containers; run `xcodebuild test` & `./gradlew testDebugUnitTest`. |
| **Phase 2: Zero-Reload WebEngine** | `iOS-WebKit-Core` (`WebViewRegistry`, `BrowserWebViewHost`, `SpaceDataStoreManager`, `WeakScriptMessageHandler`, `TabMediaBridge`, `TabHibernationManager`) + `Android-WebView-Core` (Kotlin equivalents) | `QA-Perf` (`WebViewRegistryTests`, `TabMediaBridgeLeakTests`, `WebViewRegistryTest`) | Verify Contract A zero-reload & Contract C zero-leak assertions via `xcodebuild test` & `./gradlew testDebugUnitTest`. |
| **Phase 3: Chrome, Start Page & Move Bar to Top** | `iOS-SwiftUI-Media` (Design Tokens, Bottom/Top Chrome, Start Page, Spotlight Sheet) + `Android-Compose-Media` (Compose equivalents) | `QA-Perf` (Chrome/Spotlight state & contrast token tests) | Wire `BrowserRootView` & `BrowserRootScreen` with Contract A unchanging host; run full tests & lint. |
| **Phase 4: Tab Switcher, Spaces, Private & Settings** | `iOS-SwiftUI-Media` (`TabSwitcherSheet`, `SettingsSheet`, `AppIconManager`) + `Android-Compose-Media` (`TabSwitcherSheet`, `SettingsSheet`, `AppIconAliasManager`) | `QA-Perf` (Space isolation, Private zero-write, Pin ordering & Grid/List tests) | Register Android `<activity-alias>` entries in `AndroidManifest.xml` & iOS `CFBundleAlternateIcons` in `project.yml`; run tests & lint. |
| **Phase 5: Music Player, Synth & Live Activity** | `iOS-SwiftUI-Media` (`AmbientSynthEngine`, `LocalAudioPlayer`, `MediaSessionCoordinator`, `LiveActivityManager`, `NowPlayingSheet`, `PrismSlashLiveActivity/`) + `Android-Compose-Media` (`AmbientSynthEngine`, `PrismMediaService`, `MediaControllerBridge`, `NowPlayingSheet`) | `QA-Perf` (`AmbientSynthTests`, `AmbientSynthTest` verifying zero-alloc render buffers & chord frequencies) | Wire `UIBackgroundModes: audio` / `FOREGROUND_SERVICE_MEDIA_PLAYBACK`; run full tests & lint. |
| **Phase 6: Hardening, Budgets & Packaging** | `QA-Perf` (full leak pass, FTS 10k benchmark, `build-ios.sh` `< 20 MB`, `build-apk.sh` `< 18 MB`, visual parity audit against `design-assets/ui-*.png`) | Targeted surgical fixes dispatched strictly to owning specialist if any budget fails | Re-run ALL gates, confirm `git diff src/` is empty, deliver final Release Audit Report. |

---

## 5. Mandatory 6-Field Subagent Dispatch Handoff Template

Every time the Main Worker (`Neon (xhigh)`) dispatches a `Neon (high)` subagent, the handoff payload MUST include all 6 fields:

```markdown
### Subagent Dispatch Brief
1. **Target Agent & Wave:** `<Agent-ID> | Phase <N>, Wave <W>`
2. **Exclusive Write Scope (Writable Files Only):**
   - `<exact file or directory paths from §3>`
3. **Read-Only Reference Inputs:**
   - `<exact spec sections, prototype files in src/, and design-assets/ PNG/SVGs>`
4. **Concrete Deliverables & Contracts Enforced:**
   - `<bullet list of types, methods, contracts A/B/C/D, and concurrency annotations>`
5. **Prohibited Actions:**
   - Do NOT modify `src/`, `design-assets/`, or any file outside Field 2.
   - Do NOT introduce paid dependencies or bundled web engines.
6. **Required Self-Check Before Returning:**
   - Exact files created/edited, public API signatures exported for Main Worker integration, and any edge cases noted.
```

---

## 6. Failure & Performance Regression Recovery Protocol

| Failure Category | Immediate Diagnostic Action | Recovery Ownership |
| :--- | :--- | :--- |
| **Swift 6 Strict Concurrency Error** | Inspect `@MainActor` / `Sendable` isolation mismatch in compiler output; never suppress with `@unchecked Sendable` unless guarding lock-free C atomics in `AmbientSynthEngine`. | Owning iOS specialist (`iOS-WebKit-Core` or `iOS-SwiftUI-Media`) |
| **Zero-Reload Violation (Bar Toggle Reloads Page)** | Inspect view tree identity in `BrowserRootView` / `BrowserRootScreen`; confirm single unchanging `BrowserWebViewHost` backed by `WebViewRegistry`. | Main Worker + `iOS-WebKit-Core` / `Android-WebView-Core` |
| **WebView / JS Bridge Leak Failure** | Audit `WeakScriptMessageHandler` + `removeScriptMessageHandler` (iOS) and `WeakReference` + `MutableContextWrapper` + `webView.destroy()` (Android). | `iOS-WebKit-Core` / `Android-WebView-Core` + `QA-Perf` |
| **FTS Search Latency > 10 ms** | Inspect `EXPLAIN QUERY PLAN` for `history_fts`; ensure WAL mode, prefix index (`MATCH 'term*'`), and `LIMIT 20` are active without full table scans. | `Shared-Privacy-Data` + `QA-Perf` |
| **Binary Size Exceeds Budget (`>= 20 MB` iOS / `>= 18 MB` Android)** | Inspect bundle via `du -sh` / APK Analyzer; compress PNGs, confirm `arm64-v8a` split, confirm R8 `isMinifyEnabled = true` & `isShrinkResources = true`, confirm `-Osize` on iOS Release. | Main Worker + `QA-Perf` |
| **Visual Parity Mismatch vs. `design-assets/ui-*.png`** | Diff hex tokens, continuous corner radii, single-pass frosted vibrancy, and high-contrast Play/Pause ink across all 5 palettes in both Dark and Light mode. | `iOS-SwiftUI-Media` / `Android-Compose-Media` |
| **Two Consecutive Failed Fix Attempts** | **HALT** automated retries, summarize exact compiler/test failure and root cause in 5 bullets, and ask the human reviewer for guidance. | Main Worker (`Neon (xhigh)`) |
