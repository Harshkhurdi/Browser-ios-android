import React, { useEffect, useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  AMBIENT_TRACKS,
  ASSETS,
  DEFAULT_FAVORITES,
  DEFAULT_SETTINGS,
  INITIAL_TABS,
  LOCAL_TRACKS,
} from './data/catalog';
import type {
  ActiveSheet,
  BrowserSettings,
  BrowserTab,
  FavoriteTile,
  MusicSourceTab,
  PageKey,
  SpaceId,
} from './types/browser';
import { ambientAudio } from './utils/ambientAudio';
import {
  closeTabAndResolveActive,
  createNewTab,
  getVisibleTabs,
  goBackTab,
  goForwardTab,
  navigateTab,
  resolveSiteFromInput,
  toggleMuteTab,
  togglePinTab,
  togglePlayTabAudio,
  type SearchResultItem,
} from './utils/browserEngine';
import { BottomChromeBar, TopAddressBar } from './components/AddressChrome';
import { DesignLabPanel } from './components/DesignLabPanel';
import { DynamicIslandStatusBar } from './components/DynamicIsland';
import { HomeScreenPreview } from './components/HomeScreenPreview';
import { MockWebpages } from './components/MockWebpages';
import { NowPlayingSheet } from './components/NowPlayingSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { SpotlightSheet } from './components/SpotlightSheet';
import { StartPage } from './components/StartPage';
import { TabSwitcherSheet } from './components/TabSwitcherSheet';

function getFormattedClock(now: Date): {
  timeString: string;
  greeting: string;
  dateLabel: string;
} {
  const hours = now.getHours();
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const greeting =
    hours < 12 ? 'Good morning' : hours < 18 ? 'Good afternoon' : 'Good evening';
  const dateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  return {
    timeString: `${displayHour}:${minutes}`,
    greeting,
    dateLabel,
  };
}

export default function App() {
  const [settings, setSettings] = useState<BrowserSettings>(DEFAULT_SETTINGS);
  const [tabs, setTabs] = useState<BrowserTab[]>(INITIAL_TABS);
  const [activeSpace, setActiveSpace] = useState<SpaceId>('engineering');
  const [isPrivateMode, setIsPrivateMode] = useState<boolean>(false);
  const [activeTabId, setActiveTabId] = useState<string>('tab-eng-start');
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>('none');
  const [favorites, setFavorites] = useState<FavoriteTile[]>(DEFAULT_FAVORITES);
  const [showHomeScreen, setShowHomeScreen] = useState<boolean>(false);
  const [designLabOpen, setDesignLabOpen] = useState<boolean>(true);
  const [mobileLabOpen, setMobileLabOpen] = useState<boolean>(false);
  const [clock, setClock] = useState(() => getFormattedClock(new Date()));

  // Audio player state
  const [musicSourceTab, setMusicSourceTab] = useState<MusicSourceTab>('ambient');
  const [activeTrackId, setActiveTrackId] = useState<string>(AMBIENT_TRACKS[0].id);
  const [isAmbientPlaying, setIsAmbientPlaying] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(38);
  const [volume, setVolume] = useState<number>(0.68);
  const [reloadPulse, setReloadPulse] = useState<number>(0);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
      document.body.style.backgroundColor = '#0B0C10';
    } else {
      root.classList.remove('dark');
      document.body.style.backgroundColor = '#F7F8FA';
    }
  }, [settings.theme]);

  // Live clock tick
  useEffect(() => {
    const timer = setInterval(() => setClock(getFormattedClock(new Date())), 15000);
    return () => clearInterval(timer);
  }, []);

  // Resolve current audio track metadata
  const currentTrack = useMemo(() => {
    const ambient = AMBIENT_TRACKS.find((t) => t.id === activeTrackId);
    if (ambient) {
      return {
        id: ambient.id,
        title: ambient.title,
        subtitle: `${ambient.chordLabel} · Ambient Focus`,
        artwork: ambient.artwork,
        durationSec: ambient.durationSec,
        frequencies: ambient.frequencies,
        filterCutoff: ambient.filterCutoff,
      };
    }
    const local = LOCAL_TRACKS.find((t) => t.id === activeTrackId) ?? LOCAL_TRACKS[0];
    return {
      id: local.id,
      title: local.title,
      subtitle: `${local.artist} · ${local.format}`,
      artwork: local.artwork,
      durationSec: local.durationSec,
      frequencies: local.frequencies,
      filterCutoff: 720,
    };
  }, [activeTrackId]);

  // Playback progress timer
  useEffect(() => {
    if (!isAmbientPlaying) return;
    const id = setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= currentTrack.durationSec) return 0;
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isAmbientPlaying, currentTrack.durationSec]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      ambientAudio.pause();
    };
  }, []);

  const visibleTabs = useMemo(
    () => getVisibleTabs(tabs, activeSpace, isPrivateMode),
    [tabs, activeSpace, isPrivateMode],
  );

  const activeTab = useMemo(() => {
    return (
      visibleTabs.find((t) => t.id === activeTabId) ??
      visibleTabs[0] ??
      tabs[0]
    );
  }, [visibleTabs, activeTabId, tabs]);

  const mediaTabs = useMemo(() => tabs.filter((t) => t.hasAudio), [tabs]);
  const activePlayingWebTab = useMemo(
    () => tabs.find((t) => t.hasAudio && t.isAudioPlaying && !t.isMuted),
    [tabs],
  );

  // Dynamic Island Live Activity lights up whenever Ambient/Local audio is playing OR the active tab is playing web audio
  const isIslandActive =
    isAmbientPlaying || Boolean(activeTab?.hasAudio && activeTab.isAudioPlaying && !activeTab.isMuted);
  const islandTitle = isAmbientPlaying
    ? currentTrack.title
    : activePlayingWebTab?.title ?? currentTrack.title;

  const handleUpdateSettings = (patch: Partial<BrowserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleAmbientPlay = () => {
    if (isAmbientPlaying) {
      ambientAudio.pause();
      setIsAmbientPlaying(false);
    } else {
      ambientAudio.setVolume(volume);
      ambientAudio.startChord(currentTrack.frequencies, currentTrack.filterCutoff);
      setIsAmbientPlaying(true);
    }
  };

  const handleSelectAudioTrack = (trackId: string, source: 'ambient' | 'local') => {
    setActiveTrackId(trackId);
    setElapsedSec(0);
    const list = source === 'ambient' ? AMBIENT_TRACKS : LOCAL_TRACKS;
    const found = list.find((t) => t.id === trackId);
    if (found) {
      ambientAudio.setVolume(volume);
      ambientAudio.startChord(
        found.frequencies,
        'filterCutoff' in found ? found.filterCutoff : 720,
      );
      setIsAmbientPlaying(true);
    }
  };

  const handleStepTrack = (direction: -1 | 1) => {
    const isLocal = LOCAL_TRACKS.some((t) => t.id === activeTrackId);
    const list = isLocal ? LOCAL_TRACKS : AMBIENT_TRACKS;
    const idx = list.findIndex((t) => t.id === activeTrackId);
    const nextIdx = (idx + direction + list.length) % list.length;
    handleSelectAudioTrack(list[nextIdx].id, isLocal ? 'local' : 'ambient');
  };

  const handleVolumeChange = (nextVol: number) => {
    setVolume(nextVol);
    ambientAudio.setVolume(nextVol);
  };

  const handleNavigateActive = (
    pageKey: PageKey,
    custom?: { url: string; title: string; domain: string; query?: string },
  ) => {
    setTabs((prev) => navigateTab(prev, activeTab.id, pageKey, custom));
  };

  const handleSelectFavorite = (tile: FavoriteTile) => {
    if (tile.pageKey === 'custom-search') {
      handleNavigateActive('custom-search', {
        url: tile.url,
        title: tile.label,
        domain: tile.domain,
        query: tile.label,
      });
    } else {
      handleNavigateActive(tile.pageKey);
    }
  };

  const handleSelectSearchResult = (item: SearchResultItem) => {
    if (item.kind === 'open-tab' && item.tabId) {
      const targetTab = tabs.find((t) => t.id === item.tabId);
      if (targetTab) {
        setIsPrivateMode(targetTab.isPrivate);
        if (!targetTab.isPrivate) setActiveSpace(targetTab.spaceId);
        setActiveTabId(targetTab.id);
      }
    } else if (item.pageKey === 'custom-search') {
      handleNavigateActive('custom-search', {
        url: item.url,
        title: item.title,
        domain: item.subtitle,
        query: item.query,
      });
    } else {
      handleNavigateActive(item.pageKey);
    }
    setActiveSheet('none');
  };

  const handleSubmitRawSearch = (raw: string) => {
    const resolved = resolveSiteFromInput(raw);
    if (resolved.pageKey === 'custom-search') {
      handleNavigateActive('custom-search', {
        url: resolved.url,
        title: resolved.title,
        domain: resolved.domain,
        query: resolved.query,
      });
    } else {
      handleNavigateActive(resolved.pageKey);
    }
    setActiveSheet('none');
  };

  const handleNewTab = () => {
    const usePrivate = isPrivateMode || settings.privateTabDefault;
    if (usePrivate && !isPrivateMode) {
      setIsPrivateMode(true);
    }
    const fresh = createNewTab(activeSpace, usePrivate);
    setTabs((prev) => [...prev, fresh]);
    setActiveTabId(fresh.id);
    setActiveSheet('none');
  };

  const handleCloseTab = (tabId: string) => {
    const res = closeTabAndResolveActive(tabs, tabId, activeTab.id, activeSpace, isPrivateMode);
    setTabs(res.tabs);
    setActiveTabId(res.activeTabId);
  };

  const handleSelectSpace = (space: SpaceId) => {
    setIsPrivateMode(false);
    setActiveSpace(space);
    const spaceTabs = getVisibleTabs(tabs, space, false);
    if (spaceTabs.length > 0) {
      setActiveTabId(spaceTabs[0].id);
    }
  };

  const handleTogglePrivateMode = () => {
    const nextPrivate = !isPrivateMode;
    setIsPrivateMode(nextPrivate);
    const nextTabs = getVisibleTabs(tabs, activeSpace, nextPrivate);
    if (nextTabs.length > 0) {
      setActiveTabId(nextTabs[0].id);
    }
  };

  const handleCycleAdjacentTab = (direction: -1 | 1) => {
    if (visibleTabs.length <= 1) return;
    const idx = visibleTabs.findIndex((t) => t.id === activeTab.id);
    const nextIdx = (idx + direction + visibleTabs.length) % visibleTabs.length;
    setActiveTabId(visibleTabs[nextIdx].id);
  };

  const handleReload = () => {
    setReloadPulse((n) => n + 1);
  };

  const wallpaper =
    settings.theme === 'dark' ? ASSETS.wallpaperDark : ASSETS.wallpaperLight;

  const canGoBack = activeTab.historyIndex > 0;
  const canGoForward = activeTab.historyIndex < activeTab.history.length - 1;

  const browserScreenContent = (
    <div
      className={`relative flex flex-col w-full h-full overflow-hidden select-none ${
        isPrivateMode && !showHomeScreen
          ? 'bg-[#0A0A0D] text-[#F4F4F6]'
          : 'bg-[#F7F8FA] dark:bg-[#0B0C10] text-[#111318] dark:text-[#F4F4F6]'
      }`}
    >
      {/* Subtle Ambient Background Aura on Start Page */}
      {!showHomeScreen && activeTab.pageKey === 'start' && !isPrivateMode && (
        <div className="absolute inset-0 pointer-events-none opacity-25 dark:opacity-30">
          <img
            src={wallpaper}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover blur-2xl scale-110"
          />
        </div>
      )}

      {/* iOS Status Bar + Dynamic Island Live Activity */}
      <DynamicIslandStatusBar
        timeString={clock.timeString}
        isLiveActivityActive={isIslandActive}
        artwork={currentTrack.artwork}
        trackTitle={islandTitle}
        accentId={settings.accent}
        lightStatusText={
          (isPrivateMode && !showHomeScreen) ||
          activeSheet === 'music' ||
          activeSheet === 'settings'
        }
        onTapIsland={() => {
          if (showHomeScreen) setShowHomeScreen(false);
          setActiveSheet((cur) => (cur === 'music' ? 'none' : 'music'));
        }}
      />

      {showHomeScreen ? (
        <HomeScreenPreview
          theme={settings.theme}
          appIcon={settings.appIcon}
          accentId={settings.accent}
          dateLabel={clock.dateLabel}
          onLaunchBrowser={() => setShowHomeScreen(false)}
        />
      ) : (
        <>
          {/* Top Address Bar when barPosition === 'top' */}
          {settings.barPosition === 'top' && (
            <TopAddressBar
              activeTab={activeTab}
              isPrivate={isPrivateMode}
              adShieldEnabled={settings.adShieldEnabled}
              glassVibrancy={settings.glassVibrancy}
              theme={settings.theme}
              accentId={settings.accent}
              onOpenSearch={() => setActiveSheet('search')}
              onReload={handleReload}
              onToggleShield={() =>
                handleUpdateSettings({ adShieldEnabled: !settings.adShieldEnabled })
              }
              onCycleAdjacentTab={handleCycleAdjacentTab}
            />
          )}

          {/* Main Scrollable WebKit Viewport (never reloads when toggling bar position!) */}
          <main
            aria-label="Active webpage content"
            className="relative z-10 flex-1 overflow-y-auto no-scrollbar"
          >
            {reloadPulse > 0 && (
              <div
                key={reloadPulse}
                className="sticky top-0 left-0 right-0 h-[2px] z-20 pointer-events-none ios-fade-enter bg-current opacity-20"
              />
            )}

            {activeTab.pageKey === 'start' ? (
              <StartPage
                theme={settings.theme}
                appIcon={settings.appIcon}
                accentId={settings.accent}
                glassVibrancy={settings.glassVibrancy}
                isPrivate={isPrivateMode}
                timeString={clock.timeString}
                greeting={clock.greeting}
                favorites={favorites}
                onSelectFavorite={handleSelectFavorite}
                onAddFavorite={(tile) => setFavorites((prev) => [...prev, tile])}
                onRemoveFavorite={(id) =>
                  setFavorites((prev) => prev.filter((f) => f.id !== id))
                }
                onOpenSearch={() => setActiveSheet('search')}
                nowPlayingTitle={currentTrack.title}
                nowPlayingSubtitle={currentTrack.subtitle}
                nowPlayingArtwork={currentTrack.artwork}
                isAudioPlaying={isAmbientPlaying}
                onTogglePlayAudio={handleToggleAmbientPlay}
                onOpenMusicSheet={() => setActiveSheet('music')}
              />
            ) : (
              <MockWebpages
                tab={activeTab}
                theme={settings.theme}
                accentId={settings.accent}
                onNavigate={(key) => handleNavigateActive(key)}
                onToggleTabAudioPlay={(id) => setTabs((prev) => togglePlayTabAudio(prev, id))}
                onToggleTabMute={(id) => setTabs((prev) => toggleMuteTab(prev, id))}
              />
            )}
          </main>

          {/* Bottom Thumb-Zone Pill Bar OR Slim Bottom Action Bar */}
          <BottomChromeBar
            barPosition={settings.barPosition}
            activeTab={activeTab}
            tabCount={visibleTabs.length}
            isPrivate={isPrivateMode}
            adShieldEnabled={settings.adShieldEnabled}
            glassVibrancy={settings.glassVibrancy}
            theme={settings.theme}
            accentId={settings.accent}
            isAudioPlaying={isIslandActive}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onOpenSearch={() => setActiveSheet('search')}
            onReload={handleReload}
            onToggleShield={() =>
              handleUpdateSettings({ adShieldEnabled: !settings.adShieldEnabled })
            }
            onOpenMusic={() => setActiveSheet('music')}
            onOpenTabs={() => setActiveSheet('tabs')}
            onOpenSettings={() => setActiveSheet('settings')}
            onGoBack={() => setTabs((prev) => goBackTab(prev, activeTab.id))}
            onGoForward={() => setTabs((prev) => goForwardTab(prev, activeTab.id))}
            onCycleAdjacentTab={handleCycleAdjacentTab}
          />

          {/* Interactive iOS Sheets */}
          <SpotlightSheet
            isOpen={activeSheet === 'search'}
            tabs={tabs}
            favorites={favorites}
            isPrivateMode={isPrivateMode}
            initialValue={activeTab.pageKey === 'start' ? '' : activeTab.domain}
            glassVibrancy={settings.glassVibrancy}
            theme={settings.theme}
            accentId={settings.accent}
            onClose={() => setActiveSheet('none')}
            onSelectResult={handleSelectSearchResult}
            onSubmitRawInput={handleSubmitRawSearch}
          />

          <TabSwitcherSheet
            isOpen={activeSheet === 'tabs'}
            tabs={visibleTabs}
            allTabs={tabs}
            activeTabId={activeTab.id}
            activeSpace={activeSpace}
            isPrivateMode={isPrivateMode}
            switcherStyle={settings.tabSwitcherStyle}
            glassVibrancy={settings.glassVibrancy}
            theme={settings.theme}
            accentId={settings.accent}
            onClose={() => setActiveSheet('none')}
            onSelectTab={(id) => {
              setActiveTabId(id);
              setActiveSheet('none');
            }}
            onCloseTab={handleCloseTab}
            onTogglePinTab={(id) => setTabs((prev) => togglePinTab(prev, id))}
            onToggleMuteTab={(id) => setTabs((prev) => toggleMuteTab(prev, id))}
            onNewTab={handleNewTab}
            onSelectSpace={handleSelectSpace}
            onTogglePrivateMode={handleTogglePrivateMode}
            onChangeSwitcherStyle={(style) =>
              handleUpdateSettings({ tabSwitcherStyle: style })
            }
          />

          <NowPlayingSheet
            isOpen={activeSheet === 'music'}
            sourceTab={musicSourceTab}
            onChangeSourceTab={setMusicSourceTab}
            activeTrackId={activeTrackId}
            isPlaying={isAmbientPlaying}
            elapsedSec={elapsedSec}
            volume={volume}
            glassVibrancy={settings.glassVibrancy}
            theme={settings.theme}
            accentId={settings.accent}
            mediaTabs={mediaTabs}
            onClose={() => setActiveSheet('none')}
            onTogglePlay={handleToggleAmbientPlay}
            onNextTrack={() => handleStepTrack(1)}
            onPrevTrack={() => handleStepTrack(-1)}
            onSelectTrack={handleSelectAudioTrack}
            onSeek={(sec) => setElapsedSec(sec)}
            onVolumeChange={handleVolumeChange}
            onToggleTabAudioPlay={(id) => setTabs((prev) => togglePlayTabAudio(prev, id))}
            onToggleTabMute={(id) => setTabs((prev) => toggleMuteTab(prev, id))}
          />

          <SettingsSheet
            isOpen={activeSheet === 'settings'}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onClose={() => setActiveSheet('none')}
          />
        </>
      )}

      {/* Authentic iOS Bottom Home Indicator */}
      <button
        type="button"
        onClick={() => {
          if (activeSheet !== 'none') {
            setActiveSheet('none');
          } else {
            setShowHomeScreen((prev) => !prev);
          }
        }}
        aria-label={
          activeSheet !== 'none'
            ? 'Dismiss sheet'
            : showHomeScreen
              ? 'Return to Prism Slash browser'
              : 'iOS Home Indicator'
        }
        className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-50 px-8 py-1.5 group cursor-pointer focus-visible:outline-none"
      >
        <span
          className={`block w-[124px] h-[4.5px] rounded-full ios-transition group-hover:opacity-100 ${
            showHomeScreen || isPrivateMode
              ? 'bg-white/75'
              : 'bg-[#111318]/30 dark:bg-white/40'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-[#F7F8FA] dark:bg-[#0B0C10]">
      {/* Desktop Sequoia Dark/Light Backdrop */}
      <div className="hidden sm:block fixed inset-0 pointer-events-none select-none">
        <img
          src={wallpaper}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div
          className={`absolute inset-0 ${
            settings.theme === 'dark' ? 'bg-[#0B0C10]/38' : 'bg-[#F7F8FA]/28'
          }`}
        />
      </div>

      {/* Unified Stage: Full-bleed on Mobile (<640px), Centered iPhone 16 Pro + Design Lab on Desktop (>=640px) */}
      <div className="relative z-10 min-h-dvh sm:min-h-screen w-full flex items-stretch sm:items-center justify-center sm:gap-8 sm:px-6 sm:py-5">
        {/* Device Frame (transparent full-viewport on mobile, brushed titanium iPhone 16 Pro on sm+) */}
        <div className="relative w-full h-dvh sm:w-auto sm:h-auto shrink-0">
          {/* Hardware Side Buttons (Desktop only) */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -left-[2.5px] top-[128px] w-[2.5px] h-7 rounded-l-xs bg-[#6E7078]/70 dark:bg-[#3A3C45]"
          />
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -left-[2.5px] top-[174px] w-[2.5px] h-12 rounded-l-xs bg-[#6E7078]/70 dark:bg-[#3A3C45]"
          />
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -left-[2.5px] top-[234px] w-[2.5px] h-12 rounded-l-xs bg-[#6E7078]/70 dark:bg-[#3A3C45]"
          />
          <div
            aria-hidden="true"
            className="hidden sm:block absolute -right-[2.5px] top-[198px] w-[2.5px] h-16 rounded-r-xs bg-[#6E7078]/70 dark:bg-[#3A3C45]"
          />

          {/* Outer Titanium Chassis on sm+, full viewport on mobile */}
          <div className="w-full h-full sm:w-[396px] sm:h-[min(836px,calc(100vh-40px))] sm:p-[10px] sm:rounded-[54px] sm:bg-gradient-to-b sm:from-[#3A3C43] sm:via-[#26282E] sm:to-[#1D1F25] sm:shadow-[0_32px_90px_rgba(0,0,0,0.48)] sm:ring-1 sm:ring-white/[0.18]">
            {/* Inner OLED Glass Screen */}
            <div className="relative w-full h-full sm:rounded-[44px] overflow-hidden sm:ring-1 sm:ring-black/60 bg-[#F7F8FA] dark:bg-[#0B0C10]">
              {browserScreenContent}

              {/* Discreet Mobile Design Lab Trigger (mobile only, tucked below status bar) */}
              {activeSheet === 'none' && (
                <button
                  type="button"
                  onClick={() => setMobileLabOpen(true)}
                  aria-label="Open iOS Design Lab"
                  className="sm:hidden fixed right-3 top-14 z-30 w-9 h-9 rounded-full bg-white/82 dark:bg-[#141519]/82 backdrop-blur-xl border border-black/[0.08] dark:border-white/[0.12] flex items-center justify-center text-[#111318] dark:text-[#F4F4F6] shadow-sm cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Collapsible iOS Design Lab Control Drawer */}
        <div className="hidden sm:block">
          <DesignLabPanel
            isOpen={designLabOpen}
            onToggleOpen={() => setDesignLabOpen((v) => !v)}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            showHomeScreen={showHomeScreen}
            onToggleHomeScreen={() => setShowHomeScreen((v) => !v)}
          />
        </div>
      </div>

      {/* Mobile Modal Design Lab Drawer */}
      <div className="sm:hidden">
        <DesignLabPanel
          isOpen={mobileLabOpen}
          onToggleOpen={() => setMobileLabOpen(false)}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          showHomeScreen={showHomeScreen}
          onToggleHomeScreen={() => setShowHomeScreen((v) => !v)}
          isModalOnMobile
        />
      </div>
    </div>
  );
}
