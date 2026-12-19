import React, { useState } from 'react';
import {
  Check,
  Download,
  Home,
  LayoutGrid,
  List,
  Moon,
  PanelRightClose,
  SlidersHorizontal,
  Smartphone,
  Sun,
} from 'lucide-react';
import { ACCENT_PALETTES, APP_ICON_META } from '../data/catalog';
import type { BrowserSettings, GlassVibrancy } from '../types/browser';
import { buildDesignSpecJson } from '../utils/browserEngine';
import { getAccentActionColors } from '../utils/themeHelpers';
import { AppIconMark, getStandaloneIconSvg } from './AppIcons';

interface DesignLabPanelProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  settings: BrowserSettings;
  onUpdateSettings: (patch: Partial<BrowserSettings>) => void;
  showHomeScreen: boolean;
  onToggleHomeScreen: () => void;
  isModalOnMobile?: boolean;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const DesignLabPanel: React.FC<DesignLabPanelProps> = ({
  isOpen,
  onToggleOpen,
  settings,
  onUpdateSettings,
  showHomeScreen,
  onToggleHomeScreen,
  isModalOnMobile = false,
}) => {
  const [exportedAt, setExportedAt] = useState<string | null>(null);
  const accent = getAccentActionColors(settings.accent, settings.theme);

  const handleExportAll = () => {
    const spec = buildDesignSpecJson(settings);
    const jsonString = JSON.stringify(spec, null, 2);
    triggerDownload('ios-design-spec.json', jsonString, 'application/json');

    const svgString = getStandaloneIconSvg(
      settings.appIcon,
      settings.accent,
      settings.theme,
    );
    setTimeout(() => {
      triggerDownload(`${settings.appIcon}-icon.svg`, svgString, 'image/svg+xml');
    }, 180);

    setExportedAt(`Exported JSON + ${settings.appIcon}.svg`);
    setTimeout(() => setExportedAt(null), 3200);
  };

  if (!isOpen) {
    if (isModalOnMobile) return null;
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        aria-label="Open iOS Design Lab controls"
        data-testid="design-lab-pill"
        className="fixed top-6 right-6 z-40 h-11 px-4 rounded-full bg-white/82 dark:bg-[#141519]/82 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.12] text-[#111318] dark:text-[#F4F4F6] text-[13px] font-medium inline-flex items-center gap-2 shadow-lg shadow-black/10 dark:shadow-black/40 hover:scale-[1.02] active:scale-[0.98] ios-transition cursor-pointer"
      >
        <SlidersHorizontal className="w-4 h-4" />
        <span>iOS Design Lab</span>
      </button>
    );
  }

  const vibrancyOptions: { id: GlassVibrancy; label: string }[] = [
    { id: 'ultra-thin', label: 'Ultra Thin' },
    { id: 'thin', label: 'Thin' },
    { id: 'solid', label: 'Solid Minimal' },
  ];

  return (
    <aside
      aria-label="iOS Design Lab"
      data-testid="design-lab-panel"
      className={
        isModalOnMobile
          ? 'fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end justify-center p-3'
          : 'w-[360px] max-h-[min(836px,calc(100vh-44px))] flex flex-col rounded-[26px] bg-white/82 dark:bg-[#141519]/84 backdrop-blur-2xl border border-black/[0.08] dark:border-white/[0.11] shadow-2xl shadow-black/10 dark:shadow-black/45 overflow-hidden text-[#111318] dark:text-[#F4F4F6] ios-fade-enter'
      }
    >
      <div
        className={
          isModalOnMobile
            ? 'w-full max-w-[400px] max-h-[86vh] flex flex-col rounded-[26px] bg-white dark:bg-[#141519] border border-black/[0.08] dark:border-white/[0.12] text-[#111318] dark:text-[#F4F4F6] overflow-hidden ios-sheet-enter'
            : 'flex flex-col h-full min-h-0'
        }
      >
        {/* Drawer Header */}
        <header className="px-4 py-3.5 border-b border-black/[0.07] dark:border-white/[0.08] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#525866] dark:text-[#A1A1AA]" />
            <h2 className="text-[14px] font-semibold tracking-tight">iOS Design Lab</h2>
          </div>

          <button
            type="button"
            onClick={onToggleOpen}
            aria-label="Collapse iOS Design Lab"
            className="w-8 h-8 rounded-[10px] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] flex items-center justify-center text-[#525866] dark:text-[#A1A1AA] ios-transition cursor-pointer"
          >
            <PanelRightClose className="w-4 h-4" />
          </button>
        </header>

        {/* Scrollable Controls */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-4">
          {/* Device Mode: Browser vs iOS Home Screen */}
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              Stage Preview
            </p>
            <div className="grid grid-cols-2 p-0.5 rounded-[11px] bg-black/[0.05] dark:bg-white/[0.07]">
              <button
                type="button"
                onClick={() => {
                  if (showHomeScreen) onToggleHomeScreen();
                }}
                aria-pressed={!showHomeScreen}
                className={`py-1.5 px-2 rounded-[9px] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 ios-transition cursor-pointer ${
                  !showHomeScreen
                    ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                    : 'text-[#525866] dark:text-[#A1A1AA]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Live Browser</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!showHomeScreen) onToggleHomeScreen();
                }}
                aria-pressed={showHomeScreen}
                className={`py-1.5 px-2 rounded-[9px] text-[12px] font-medium inline-flex items-center justify-center gap-1.5 ios-transition cursor-pointer ${
                  showHomeScreen
                    ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                    : 'text-[#525866] dark:text-[#A1A1AA]'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home Screen</span>
              </button>
            </div>
          </div>

          {/* Bar Position */}
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              Address Bar Position
            </p>
            <div className="grid grid-cols-2 p-0.5 rounded-[11px] bg-black/[0.05] dark:bg-white/[0.07]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ barPosition: 'bottom' })}
                aria-pressed={settings.barPosition === 'bottom'}
                className={`py-1.5 rounded-[9px] text-[12px] font-medium ios-transition cursor-pointer ${
                  settings.barPosition === 'bottom'
                    ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                    : 'text-[#525866] dark:text-[#A1A1AA]'
                }`}
              >
                Bottom Thumb
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ barPosition: 'top' })}
                aria-pressed={settings.barPosition === 'top'}
                className={`py-1.5 rounded-[9px] text-[12px] font-medium ios-transition cursor-pointer ${
                  settings.barPosition === 'top'
                    ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                    : 'text-[#525866] dark:text-[#A1A1AA]'
                }`}
              >
                Top Bar
              </button>
            </div>
          </div>

          {/* Tab Switcher Style & Appearance */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <p className="text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
                Tab Switcher
              </p>
              <div className="grid grid-cols-2 p-0.5 rounded-[11px] bg-black/[0.05] dark:bg-white/[0.07]">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ tabSwitcherStyle: 'grid' })}
                  aria-label="Card Grid style"
                  aria-pressed={settings.tabSwitcherStyle === 'grid'}
                  className={`py-1.5 rounded-[9px] text-[11.5px] font-medium inline-flex items-center justify-center gap-1 ios-transition cursor-pointer ${
                    settings.tabSwitcherStyle === 'grid'
                      ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                      : 'text-[#525866] dark:text-[#A1A1AA]'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ tabSwitcherStyle: 'list' })}
                  aria-label="Compact List style"
                  aria-pressed={settings.tabSwitcherStyle === 'list'}
                  className={`py-1.5 rounded-[9px] text-[11.5px] font-medium inline-flex items-center justify-center gap-1 ios-transition cursor-pointer ${
                    settings.tabSwitcherStyle === 'list'
                      ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                      : 'text-[#525866] dark:text-[#A1A1AA]'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span>List</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
                Theme
              </p>
              <div className="grid grid-cols-2 p-0.5 rounded-[11px] bg-black/[0.05] dark:bg-white/[0.07]">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  aria-label="Dark mode"
                  aria-pressed={settings.theme === 'dark'}
                  className={`py-1.5 rounded-[9px] text-[11.5px] font-medium inline-flex items-center justify-center gap-1 ios-transition cursor-pointer ${
                    settings.theme === 'dark'
                      ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                      : 'text-[#525866] dark:text-[#A1A1AA]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  aria-label="Light mode"
                  aria-pressed={settings.theme === 'light'}
                  className={`py-1.5 rounded-[9px] text-[11.5px] font-medium inline-flex items-center justify-center gap-1 ios-transition cursor-pointer ${
                    settings.theme === 'light'
                      ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                      : 'text-[#525866] dark:text-[#A1A1AA]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </button>
              </div>
            </div>
          </div>

          {/* Logo & App Icon Studio */}
          <div className="space-y-2">
            <p className="text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              Logo &amp; App Icon Studio
            </p>
            <div className="grid grid-cols-2 gap-2">
              {APP_ICON_META.map((icon) => {
                const selected = settings.appIcon === icon.id;
                return (
                  <button
                    key={icon.id}
                    type="button"
                    onClick={() => onUpdateSettings({ appIcon: icon.id })}
                    aria-label={`Select ${icon.name} icon`}
                    aria-pressed={selected}
                    className={`p-2.5 rounded-[14px] border flex items-center gap-2 text-left ios-transition cursor-pointer ${
                      selected
                        ? 'bg-black/[0.04] dark:bg-white/[0.07]'
                        : 'border-black/[0.07] dark:border-white/[0.08] hover:bg-black/[0.02] dark:hover:bg-white/[0.03]'
                    }`}
                    style={selected ? { borderColor: accent.bg } : undefined}
                  >
                    <AppIconMark
                      iconId={icon.id}
                      accentId={settings.accent}
                      theme={settings.theme}
                      size={32}
                      className="shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold leading-tight">{icon.name}</p>
                      <p className="text-[10px] text-[#525866] dark:text-[#A1A1AA] truncate mt-0.5">
                        {icon.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Palette */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
                Accent Palette
              </p>
              <span className="text-[11px] text-[#525866] dark:text-[#A1A1AA]">
                {ACCENT_PALETTES.find((a) => a.id === settings.accent)?.name}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 px-1">
              {ACCENT_PALETTES.map((palette) => {
                const selected = settings.accent === palette.id;
                return (
                  <button
                    key={palette.id}
                    type="button"
                    onClick={() => onUpdateSettings({ accent: palette.id })}
                    aria-label={`Select ${palette.name} accent`}
                    aria-pressed={selected}
                    className={`w-10 h-10 rounded-full flex items-center justify-center border ios-transition cursor-pointer ${
                      selected
                        ? 'scale-105 border-[#111318] dark:border-[#F4F4F6]'
                        : 'border-black/[0.1] dark:border-white/[0.14] hover:scale-105'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center border border-black/10"
                      style={{
                        backgroundColor:
                          palette.id === 'monochrome'
                            ? settings.theme === 'dark'
                              ? '#F4F4F6'
                              : '#111318'
                            : palette.swatchHex,
                      }}
                    >
                      {selected && (
                        <Check
                          className="w-3.5 h-3.5 stroke-[2.8]"
                          style={{
                            color:
                              palette.id === 'monochrome'
                                ? settings.theme === 'dark'
                                  ? '#0B0C10'
                                  : '#FFFFFF'
                                : palette.id === 'obsidian-cyan'
                                  ? '#061419'
                                  : '#FFFFFF',
                          }}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Glass Vibrancy */}
          <div className="space-y-1.5">
            <p className="text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              Glass Vibrancy
            </p>
            <div className="grid grid-cols-3 p-0.5 rounded-[11px] bg-black/[0.05] dark:bg-white/[0.07]">
              {vibrancyOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ glassVibrancy: opt.id })}
                  aria-pressed={settings.glassVibrancy === opt.id}
                  className={`py-1.5 px-1 rounded-[9px] text-[11px] font-medium whitespace-nowrap ios-transition cursor-pointer ${
                    settings.glassVibrancy === opt.id
                      ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                      : 'text-[#525866] dark:text-[#A1A1AA]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Export Footer */}
        <footer className="p-4 border-t border-black/[0.07] dark:border-white/[0.08] space-y-2 shrink-0">
          <button
            type="button"
            onClick={handleExportAll}
            data-testid="export-spec-btn"
            className="w-full h-11 rounded-[14px] text-[13px] font-semibold inline-flex items-center justify-center gap-2 shadow-sm ios-transition active:scale-[0.98] cursor-pointer"
            style={{ backgroundColor: accent.bg, color: accent.ink }}
          >
            <Download className="w-4 h-4" />
            <span>Export iOS Design Spec</span>
          </button>
          <p className="text-[11px] text-center text-[#525866] dark:text-[#A1A1AA] min-h-[16px]">
            {exportedAt ?? 'Downloads ios-design-spec.json + active .svg icon'}
          </p>
        </footer>
      </div>
    </aside>
  );
};
