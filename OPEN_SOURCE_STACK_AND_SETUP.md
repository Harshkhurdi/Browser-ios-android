# Prism Slash Mobile — Open-Source Stack & Local Setup (`$0` Spend)

> **Scope:** Complete, conflict-free native toolchain, dependency manifest, concurrency architecture, and local build/test setup for **Prism Slash iOS (`native-ios/`)** and **Prism Slash Android (`native-android/`)**.
>
> **Golden Rule:** Keep `src/` strictly **read-only** as the live React visual/behavioral reference. All native production code lives in `native-ios/` and `native-android/`, plus the shared build-time blocklist compiler in `scripts/build-blocklist.mjs`.

---

## 1. Zero-Dollar, Zero-Bloat Architecture Policy

| Policy Rule | Enforcement |
| :--- | :--- |
| **`$0` Cost Forever** | Zero paid SDKs, zero paid API keys, zero cloud subscriptions, zero analytics/crash telemetry SDKs. |
| **OS-Bundled Web Engines Only** | iOS uses Apple WebKit (`WKWebView` + native C++ `WKContentRuleList`). Android uses OS WebView (`android.webkit.WebView` + `androidx.webkit`). **Never** bundle Chromium, GeckoView, Electron, React Native, Flutter, or Capacitor. |
| **Native UI & Hardware Acceleration** | iOS uses Swift 6 + SwiftUI + UIKit `UIViewRepresentable` hosts. Android uses Kotlin 2.0+ + Jetpack Compose + `AndroidView` hosts. |
| **Local-First SQLite WAL + FTS5** | iOS uses `GRDB.swift` v7.0.0+. Android uses AndroidX Room (SQLite WAL + FTS4/FTS5). Sub-10 ms Spotlight search across tabs, history, and bookmarks with zero external network calls. |
| **Offline-Safe Privacy Lists** | `scripts/build-blocklist.mjs` fetches EasyList, EasyPrivacy, and Peter Lowe's ad-server list at build time and falls back deterministically to committed offline snapshots when air-gapped. |

---

## 2. System Architecture & Concurrency Models

### 2.1 High-Level Dual-Platform Architecture

```text
+------------------------------------------------------------------------------+
|  REFERENCE LAYER (Read-Only)                                                 |
|  src/  (React 19 prototype)      design-assets/ (19 PNG/SVG reference files) |
+--------------------------------------+---------------------------------------+
                                       | 1:1 visual & behavioral parity
           +---------------------------+---------------------------+
           v                                                       v
+--------------------------------------+  +------------------------------------+
|  native-ios/ (Swift 6 + SwiftUI)     |  |  native-android/ (Kotlin + Compose)|
|  ----------------------------------- |  |  --------------------------------- |
|  UI (@MainActor):                    |  |  UI (Main Thread / Compose):       |
|   BrowserRootView, BottomThumbBar,   |  |   BrowserRootScreen, BottomThumbBar|
|   TopAddressBar, Sheets, StartPage   |  |   TopAddressBar, Sheets, StartPage |
|  ----------------------------------- |  |  --------------------------------- |
|  WebEngine (@MainActor):             |  |  WebEngine (Main + IO Intercept):  |
|   WebViewRegistry (zero-reload)      |  |   WebViewRegistry (zero-reload)    |
|   WKContentRuleList (C++ blocker)    |  |   RequestBlockerInterceptor (O(1)) |
|   Per-Space WKWebsiteDataStore       |  |   Per-Space WebView storage/cookie |
|   WeakScriptMessageHandler (JS)      |  |   Weak @JavascriptInterface bridge |
|  ----------------------------------- |  |  --------------------------------- |
|  Persistence (Sendable Actor/Pool):  |  |  Persistence (Dispatchers.IO):     |
|   GRDB.swift v7 DatabasePool (WAL)   |  |   Room SQLite (WAL + FTS4/FTS5)    |
|   FTS5 virtual table (<10 ms)        |  |   Reactive Flow<List<...>> queries |
|  ----------------------------------- |  |  --------------------------------- |
|  Audio & Live Activity:              |  |  Audio & Lock Screen:              |
|   Lock-free AVAudioSourceNode synth  |  |   Lock-free AudioTrack PCM synth   |
|   AVPlayer (local mp3/flac/m4a)      |  |   Media3 ExoPlayer (local files)   |
|   MPNowPlayingInfoCenter +           |  |   Media3 MediaSessionService       |
|   ActivityKit Dynamic Island         |  |   (Notification + Lock Screen)     |
+--------------------------------------+  +------------------------------------+
           ^                                                       ^
           +---------------------------+---------------------------+
                                       |
              +------------------------+------------------------+
              |  scripts/build-blocklist.mjs (Shared Node 20+)  |
              |  EasyList + EasyPrivacy + Peter Lowe's ->       |
              |  iOS WKContentRuleList JSON + Android domain    |
              |  trie / rules (with committed offline fallback) |
              +-------------------------------------------------+
```

### 2.2 Strict Concurrency Rules

#### iOS (`SWIFT_VERSION: "6.0"`, `SWIFT_STRICT_CONCURRENCY: complete`)
1. **UI & WebKit (`@MainActor`):** All SwiftUI views, `WebViewRegistry`, `WKWebView` instances, `WKContentRuleListStore` attachments, and `ThemeStore` state are strictly `@MainActor`-isolated.
2. **Persistence (`Sendable` + `GRDB.swift` v7 `DatabasePool`):** All database records conform to `Sendable`, `Codable`, `FetchableRecord`, and `PersistableRecord`. Reads execute concurrently on GRDB reader threads (`dbPool.read { ... }`); writes serialize through WAL (`dbPool.write { ... }`) without blocking `@MainActor`.
3. **Real-Time Audio Render Thread (Lock-Free):** `AVAudioSourceNode` render callback MUST NOT allocate Swift objects, touch `@MainActor`, acquire `NSLock`/`os_unfair_lock`, or call Objective-C message sends. Control updates (chord frequencies, filter cutoff, gain, play/pause target) pass exclusively via C11 atomics / `UnsafeMutablePointer<SynthRenderState>` or `OSAllocatedUnfairLock`-free double-buffered parameter snapshots.
4. **JS Bridge Zero-Retain Cycle:** `WKUserContentController` retains script message handlers strongly. Always wrap the target in `WeakScriptMessageHandler` and call `removeScriptMessageHandler(forName:)` when closing or hibernating a tab.

#### Android (Kotlin 2.0+ Coroutines + Structured Concurrency)
1. **UI & WebView (`Dispatchers.Main.immediate`):** Compose state (`StateFlow` via `collectAsStateWithLifecycle`), `WebViewRegistry`, and `WebView` lifecycle operations stay strictly on the Main thread.
2. **Request Interception (`WebViewClient.shouldInterceptRequest`):** Executes on WebView's background IO thread. `RequestBlockerInterceptor` MUST use an immutable, lock-free read structure (frozen `HashSet<String>` / domain suffix trie swapped via `AtomicReference`) so every sub-resource check finishes in `< 0.1 ms` with zero thread contention.
3. **Persistence (`Dispatchers.IO`):** Room DAOs expose `suspend` functions and `Flow<T>`. WAL journaling (`JournalMode.WRITE_AHEAD_LOGGING`) is explicitly enabled so Spotlight FTS queries run concurrently with background history inserts.
4. **Audio & Media3 (`MediaSessionService` + Dedicated Audio Thread):** Local `.mp3`/`.flac`/`.m4a`/`.wav` playback runs in `ExoPlayer` inside `PrismMediaService : MediaSessionService`. Built-in ambient chord synthesis renders directly into a low-latency `AudioTrack` (`PERFORMANCE_MODE_LOW_LATENCY`) on a dedicated high-priority render thread using pre-allocated `FloatArray` buffers and atomic parameter reads (zero heap allocations inside the render loop).

---

## 3. `$0` Open-Source Dependency & Tooling Matrix

### 3.1 iOS Dependencies & Tools (`native-ios/`)

| Component | Package / Tool | Version | License | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| Web Engine & Blocker | Apple `WebKit` (`WKWebView`, `WKContentRuleList`) | iOS 18 SDK (OS-bundled) | Apple SDK | Native browsing, C++ ad blocking, per-Space `WKWebsiteDataStore` |
| SQLite + FTS5 | `groue/GRDB.swift` (SPM) | `>= 7.0.0` | MIT | SQLite WAL `DatabasePool`, Swift 6 `Sendable` records, FTS5 Spotlight search |
| Audio & Controls | Apple `AVFoundation`, `MediaPlayer`, `ActivityKit` | iOS 18 SDK (OS-bundled) | Apple SDK | Lock-free `AVAudioEngine` synth, `AVPlayer` local files, Dynamic Island Live Activity |
| Project Generator | `XcodeGen` | `>= 2.42.0` | MIT | Reproducible `PrismSlash.xcodeproj` from `project.yml` |
| Linter / Formatter | `SwiftLint` + `SwiftFormat` | Latest Homebrew | MIT | Strict Swift 6 style & static checks |
| SVG Rasterizer | `resvg` | Latest Homebrew | MPL-2.0 / Apache-2.0 / MIT | Build-time `.svg` -> AppIcon `.png` asset generation |

### 3.2 Android Dependencies & Tools (`native-android/`)

| Component | Artifact / Tool | Version | License | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| Language & Build | Kotlin + AGP + KSP | Kotlin `2.0.21`, AGP `8.7.3`, KSP `2.0.21-1.0.28` | Apache-2.0 | Mutually compatible K2 compilation, Room KSP (`ksp.useKSP2=false`), and detekt parity |
| UI Toolkit | Jetpack Compose BOM | `2025.01.00` (`ui`, `foundation`, `material3`, `animation`) | Apache-2.0 | Custom Sequoia glass/monochrome UI, 165 ms motion curves (custom SVG `VectorDrawable`s — no `material-icons-extended` bloat) |
| Web Engine | `androidx.webkit:webkit` | `1.12.1` | Apache-2.0 | OS WebView enhancements, dark strategy, safe browsing, cookie/storage APIs |
| SQLite + FTS | `androidx.room:room-runtime`, `room-ktx`, `room-compiler` | `2.6.1` | Apache-2.0 | SQLite WAL persistence + FTS4/FTS5 Spotlight search |
| Media & Lock Screen | `androidx.media3:media3-exoplayer`, `media3-session` | `1.5.1` | Apache-2.0 | Local audio playback + `MediaSessionService` notification & lock-screen controls (custom Compose UI — no `media3-ui` bloat) |
| Preferences | `androidx.datastore:datastore-preferences` | `1.1.2` | Apache-2.0 | Zero-ANR async preferences for Bar Position, Theme, Accent, Icon |
| Testing | `junit:junit`, `org.jetbrains.kotlinx:kotlinx-coroutines-test`, `org.robolectric:robolectric` | `4.13.2`, `1.9.0`, `4.14.1` | EPL-1.0 / Apache-2.0 / MIT | Fast JVM unit tests (`./gradlew testDebugUnitTest`) |
| Linter / Static Analysis | `org.jlleitschuh.gradle.ktlint`, `io.gitlab.arturbosch.detekt` | `12.1.2`, `1.23.7` | MIT / Apache-2.0 | Formatting & static code quality enforcement |

### 3.3 Shared Privacy Blocklist Sources (`scripts/build-blocklist.mjs`)

| Source | License | Target Output |
| :--- | :--- | :--- |
| EasyList | GPL-3.0 / CC-BY-SA-3.0 | Compiled iOS `content-rules.json` + Android `domains.txt` / `rules.json` |
| EasyPrivacy | GPL-3.0 / CC-BY-SA-3.0 | Tracker & beacon blocking rules |
| Peter Lowe's Ad and Tracking Server List | Free / Open | High-precision host-level O(1) domain blockset |
| Offline Fallback Snapshots | Committed in repo | Guaranteed zero-network build & test determinism |

---

## 4. Machine Setup Commands (macOS + Android SDK)

### 4.1 macOS Prerequisites (for both iOS & Android)

```bash
# 1. Install Xcode 16+ from the Mac App Store (free Apple ID — no paid Developer Program required for Simulator or personal device sideloading)
xcode-select --install
sudo xcodebuild -license accept

# 2. Install free open-source CLI tools via Homebrew
brew install xcodegen swiftlint swiftformat resvg node@22 openjdk@17

# 3. Verify Java 17 (required by Gradle 8.x / AGP 8.7)
export JAVA_HOME="$(/usr/libexec/java_home -v 17)"
java -version
```

### 4.2 Android SDK Setup (Command-Line Only or Android Studio — `$0`)

```bash
# Option A: Install Android Studio (free) OR command-line tools via Homebrew
brew install --cask android-commandlinetools

export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"

yes | sdkmanager --licenses
sdkmanager \
  "platform-tools" \
  "platforms;android-35" \
  "build-tools;35.0.0"

# Verify SDK & Gradle wrapper readiness
adb --version
```

### 4.3 Build Privacy Blocklists (Shared Step Before Native Builds)

```bash
# Generates both iOS WKContentRuleList JSON and Android O(1) domain/rule assets
# Automatically falls back to committed offline snapshots if offline
node scripts/build-blocklist.mjs
```

---

## 5. Ready-to-Use Native Configuration Files

### 5.1 `native-ios/project.yml` (XcodeGen — Swift 6 Strict Concurrency, Free Local Signing)

```yaml
name: PrismSlash
options:
  bundleIdPrefix: dev.prismslash
  deploymentTarget:
    iOS: "18.0"
  xcodeVersion: "16.0"
  createIntermediateGroups: true
  defaultConfig: Debug

settings:
  base:
    SWIFT_VERSION: "6.0"
    SWIFT_STRICT_CONCURRENCY: complete
    ENABLE_USER_SCRIPT_SANDBOXING: YES
    DEAD_CODE_STRIPPING: YES
    DEVELOPMENT_TEAM: ""
    CODE_SIGN_STYLE: Automatic

packages:
  GRDB:
    url: https://github.com/groue/GRDB.swift.git
    from: 7.0.0

targets:
  PrismSlash:
    type: application
    platform: iOS
    deploymentTarget: "18.0"
    sources:
      - path: PrismSlash
        excludes:
          - Resources/Info.plist
          - Resources/Blocklists
      - path: PrismSlash/Resources/Blocklists
        buildPhase: resources
    info:
      path: PrismSlash/Resources/Info.plist
      properties:
        CFBundleDisplayName: Prism Slash
        CFBundleShortVersionString: "1.0.0"
        CFBundleVersion: "1"
        NSSupportsLiveActivities: true
        UIBackgroundModes:
          - audio
        UILaunchScreen: {}
        NSAppTransportSecurity:
          NSAllowsArbitraryLoads: true
        CFBundleIcons:
          CFBundlePrimaryIcon:
            CFBundleIconName: AppIcon
          CFBundleAlternateIcons:
            KineticArc:
              CFBundleIconFiles:
                - KineticArcIcon
            VeloMonolith:
              CFBundleIconFiles:
                - VeloMonolithIcon
            PureAperture:
              CFBundleIconFiles:
                - PureApertureIcon
    settings:
      base:
        PRODUCT_BUNDLE_IDENTIFIER: dev.prismslash.ios
        ASSETCATALOG_COMPILER_APPICON_NAME: AppIcon
        ASSETCATALOG_COMPILER_INCLUDE_ALL_APPICON_ASSETS: YES
        INFOPLIST_KEY_UIApplicationSceneManifest_Generation: YES
        INFOPLIST_KEY_UISupportedInterfaceOrientations_iPhone: UIInterfaceOrientationPortrait
      configs:
        Release:
          SWIFT_OPTIMIZATION_LEVEL: -Osize
          SWIFT_COMPILATION_MODE: wholemodule
          STRIP_INSTALLED_PRODUCT: YES
    dependencies:
      - package: GRDB
        product: GRDB
      - target: PrismSlashLiveActivity
        embed: true

  PrismSlashLiveActivity:
    type: app-extension
    platform: iOS
    deploymentTarget: "18.0"
    sources:
      - path: PrismSlashLiveActivity
        excludes:
          - Info.plist
    info:
      path: PrismSlashLiveActivity/Info.plist
      properties:
        CFBundleDisplayName: Prism Slash Live Activity
        CFBundleShortVersionString: "1.0.0"
        CFBundleVersion: "1"
        NSExtension:
          NSExtensionPointIdentifier: com.apple.widgetkit-extension
    settings:
      base:
        PRODUCT_BUNDLE_IDENTIFIER: dev.prismslash.ios.liveactivity
        SKIP_INSTALL: YES

  PrismSlashTests:
    type: bundle.unit-test
    platform: iOS
    deploymentTarget: "18.0"
    sources:
      - path: PrismSlashTests
    settings:
      base:
        GENERATE_INFOPLIST_FILE: YES
        PRODUCT_BUNDLE_IDENTIFIER: dev.prismslash.ios.tests
        TEST_HOST: "$(BUILT_PRODUCTS_DIR)/PrismSlash.app/$(BUNDLE_EXECUTABLE_FOLDER_PATH)/PrismSlash"
        BUNDLE_LOADER: "$(TEST_HOST)"
    dependencies:
      - target: PrismSlash

schemes:
  PrismSlash:
    build:
      targets:
        PrismSlash: all
        PrismSlashLiveActivity: all
        PrismSlashTests: [test]
    test:
      targets:
        - PrismSlashTests
```

### 5.2 `native-ios/.swiftlint.yml`

```yaml
included:
  - PrismSlash
  - PrismSlashLiveActivity
  - PrismSlashTests

excluded:
  - .build
  - DerivedData

opt_in_rules:
  - empty_count
  - explicit_init
  - fatal_error_message
  - first_where
  - force_unwrapping
  - implicitly_unwrapped_optional
  - sorted_imports
  - weak_delegate

disabled_rules:
  - trailing_comma

line_length:
  warning: 120
  error: 150

function_body_length:
  warning: 60
  error: 100

type_body_length:
  warning: 300
  error: 450

identifier_name:
  min_length: 2
  excluded:
    - id
    - x
    - y
    - i
    - n
    - db
```

### 5.3 `native-android/settings.gradle.kts`

```kotlin
pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\.android.*")
                includeGroupByRegex("com\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "PrismSlashAndroid"
include(":app")
```

### 5.4 `native-android/build.gradle.kts` (Root Plugin Versions — Mutually Compatible Matrix)

```kotlin
plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.28" apply false
    id("org.jlleitschuh.gradle.ktlint") version "12.1.2" apply false
    id("io.gitlab.arturbosch.detekt") version "1.23.7" apply false
}
```

### 5.5 `native-android/gradle.properties` (KSP1 Stability for Room 2.6.1 & Fast Local Builds)

```properties
org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
org.gradle.parallel=true
org.gradle.caching=true
android.useAndroidX=true
kotlin.code.style=official
# Keeps Room 2.6.1 annotation generation 100% compatible with Kotlin 2.0.21
ksp.useKSP2=false
```

### 5.6 `native-android/app/build.gradle.kts` (Tiny `arm64-v8a` Split, R8 Minification, Room + Media3 + WebKit)

```kotlin
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
    id("com.google.devtools.ksp")
    id("org.jlleitschuh.gradle.ktlint")
    id("io.gitlab.arturbosch.detekt")
}

android {
    namespace = "dev.prismslash.android"
    compileSdk = 35

    defaultConfig {
        applicationId = "dev.prismslash.android"
        minSdk = 28
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    splits {
        abi {
            isEnable = true
            reset()
            include("arm64-v8a")
            isUniversalApk = false
        }
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            // Free local debug signing fallback for local sideload testing; override via env vars for release keystore
            signingConfig = signingConfigs.getByName("debug")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    packaging {
        resources {
            excludes += setOf(
                "/META-INF/{AL2.0,LGPL2.1}",
                "META-INF/DEPENDENCIES",
                "META-INF/LICENSE*",
                "META-INF/NOTICE*",
            )
        }
    }

    testOptions {
        unitTests.isIncludeAndroidResources = true
    }
}

kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_17)
        freeCompilerArgs.addAll(
            "-opt-in=androidx.compose.material3.ExperimentalMaterial3Api",
            "-opt-in=androidx.media3.common.util.UnstableApi",
        )
    }
}

detekt {
    config.setFrom(files("$rootDir/detekt.yml"))
    buildUponDefaultConfig = true
}

ksp {
    arg("room.schemaLocation", "$projectDir/schemas")
    arg("room.incremental", "true")
    arg("room.generateKotlin", "true")
}

dependencies {
    val composeBom = platform("androidx.compose:compose-bom:2025.01.00")
    implementation(composeBom)
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.animation:animation")

    // OS-bundled WebView enhancements (Zero Chromium bundling)
    implementation("androidx.webkit:webkit:1.12.1")

    // Room SQLite WAL + FTS4/FTS5
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("androidx.room:room-ktx:2.6.1")
    ksp("androidx.room:room-compiler:2.6.1")

    // Preferences DataStore
    implementation("androidx.datastore:datastore-preferences:1.1.2")

    // AndroidX Media3 (Local audio + Lock screen / Notification controls; custom Compose UI)
    implementation("androidx.media3:media3-exoplayer:1.5.1")
    implementation("androidx.media3:media3-session:1.5.1")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    // Unit Testing ($0 local JVM runner)
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.9.0")
    testImplementation("org.robolectric:robolectric:4.14.1")
    testImplementation("androidx.room:room-testing:2.6.1")
    testImplementation("androidx.test:core:1.6.1")
}
```

---

## 6. Automated Test Commands & Local Build Scripts

### 6.1 Mandatory Automated Verification Gates

Always run the exact platform-native test runners below (never `swift test` for an XcodeGen iOS app target):

```bash
# 1. Shared blocklist build verification
node scripts/build-blocklist.mjs

# 2. iOS Simulator build + unit tests + strict SwiftLint
cd native-ios
xcodegen generate
swiftlint lint --strict
xcodebuild test \
  -project PrismSlash.xcodeproj \
  -scheme PrismSlash \
  -destination 'platform=iOS Simulator,name=iPhone 16 Pro' \
  CODE_SIGNING_ALLOWED=NO

# 3. Android JVM unit tests + debug build + ktlint + detekt
cd ../native-android
./gradlew ktlintCheck detekt assembleDebug testDebugUnitTest
```

### 6.2 `native-ios/scripts/build-ios.sh` (Free Local Simulator & Archive Packaging)

```bash
#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
IOS_DIR="$ROOT_DIR/native-ios"

echo "[1/4] Updating shared privacy blocklists..."
node "$ROOT_DIR/scripts/build-blocklist.mjs"

echo "[2/4] Generating Xcode project via XcodeGen..."
cd "$IOS_DIR"
xcodegen generate

echo "[3/4] Running SwiftLint & iOS Simulator Unit Tests..."
swiftlint lint --strict
xcodebuild test \
  -project PrismSlash.xcodeproj \
  -scheme PrismSlash \
  -destination 'platform=iOS Simulator,name=iPhone 16 Pro' \
  CODE_SIGNING_ALLOWED=NO

echo "[4/4] Building Release Simulator .app bundle & checking binary size (< 20 MB budget)..."
xcodebuild build \
  -project PrismSlash.xcodeproj \
  -scheme PrismSlash \
  -configuration Release \
  -sdk iphonesimulator \
  -derivedDataPath "$IOS_DIR/build/DerivedData" \
  CODE_SIGNING_ALLOWED=NO

APP_BUNDLE="$IOS_DIR/build/DerivedData/Build/Products/Release-iphonesimulator/PrismSlash.app"
APP_SIZE_KB=$(du -sk "$APP_BUNDLE" | awk '{print $1}')
APP_SIZE_MB=$(awk "BEGIN {printf \"%.2f\", $APP_SIZE_KB/1024}")
echo "Built $APP_BUNDLE (${APP_SIZE_MB} MB / ${APP_SIZE_KB} KB)"
if [ "$APP_SIZE_KB" -ge 20480 ]; then
  echo "ERROR: iOS app bundle (${APP_SIZE_MB} MB) exceeds 20 MB (20480 KB) hard budget!"
  exit 1
fi
echo "iOS build & size budget check PASSED."
```

### 6.3 `native-android/scripts/build-apk.sh` (Free Local `arm64-v8a` Release APK + Size Gate)

```bash
#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
ANDROID_DIR="$ROOT_DIR/native-android"

echo "[1/4] Updating shared privacy blocklists..."
node "$ROOT_DIR/scripts/build-blocklist.mjs"

echo "[2/4] Running ktlint, detekt, and JVM unit tests..."
cd "$ANDROID_DIR"
./gradlew ktlintCheck detekt testDebugUnitTest

echo "[3/4] Building R8-minified arm64-v8a Release APK..."
./gradlew assembleRelease

APK_PATH="$ANDROID_DIR/app/build/outputs/apk/release/app-arm64-v8a-release.apk"
if [ ! -f "$APK_PATH" ]; then
  APK_PATH="$(find "$ANDROID_DIR/app/build/outputs/apk/release" -name '*arm64-v8a*.apk' | head -n 1)"
fi

echo "[4/4] Verifying APK size budget (< 18 MB)..."
APK_BYTES=$(wc -c < "$APK_PATH")
APK_MB=$(( (APK_BYTES + 1048575) / 1048576 ))
echo "Built $APK_PATH (${APK_MB} MB / ${APK_BYTES} bytes)"
if [ "$APK_BYTES" -ge 18874368 ]; then
  echo "ERROR: Android arm64-v8a Release APK (${APK_MB} MB) exceeds 18 MB hard budget!"
  exit 1
fi
echo "Android build & size budget check PASSED."
```
