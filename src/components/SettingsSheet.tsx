import React from 'react';
import { Moon, Sun, X } from 'lucide-react';
import { APP_ICON_META } from '../data/catalog';
import type { BrowserSettings } from '../types/browser';
import { getAccentActionColors, getSheetSurfaceClass } from '../utils/themeHelpers';
import { AppIconMark } from './AppIcons';

interface SettingsSheetProps {
  isOpen: boolean;
  settings: BrowserSettings;
  onUpdateSettings: (patch: Partial<BrowserSettings>) => void;
  onClose: () => void;
}

const IosToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
  activeColor: string;
}> = ({ checked, onChange, label, activeColor }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onChange}
    className={`relative w-[46px] h-[27px] rounded-full ios-transition shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40 ${
      checked ? '' : 'bg-black/[0.14] dark:bg-white/[0.18]'
    }`}
    style={checked ? { backgroundColor: activeColor } : undefined}
  >
    <span
      className={`block w-[21px] h-[21px] rounded-full bg-white shadow-sm ios-transition ${
        checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
      }`}
    />
  </button>
);

export const SettingsSheet: React.FC<SettingsSheetProps> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
}) => {
  if (!isOpen) return null;

  const accent = getAccentActionColors(settings.accent, settings.theme);
  const sheetBg = getSheetSurfaceClass(settings.glassVibrancy);
  const isTopBar = settings.barPosition === 'top';
  const toggleFill = settings.accent === 'monochrome' ? '#34C759' : accent.bg;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Browser Settings"
      className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 backdrop-blur-xs ios-fade-enter"
    >
      <div
        className={`h-[calc(100%-56px)] rounded-t-[28px] border-t border-black/[0.08] dark:border-white/[0.12] flex flex-col overflow-hidden ios-sheet-enter ${sheetBg}`}
      >
        {/* Drag Handle + Header */}
        <div className="pt-2.5 pb-2.5 px-4 border-b border-black/[0.06] dark:border-white/[0.08] shrink-0">
          <div className="w-9 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-2.5" />
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold tracking-tight text-[#111318] dark:text-[#F4F4F6]">
              Settings
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Settings"
              className="w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.09] flex items-center justify-center text-[#525866] dark:text-[#A1A1AA] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Native iOS Inset Grouped List */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-5 text-[#111318] dark:text-[#F4F4F6]">
          {/* Flagship Section: Move Bar to Top */}
          <section className="space-y-2">
            <p className="px-2 text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              Address Bar Layout
            </p>
            <div className="rounded-[18px] bg-white dark:bg-[#191B22] border border-black/[0.06] dark:border-white/[0.08] p-3.5 space-y-3.5">
              {/* Live Segmented Visual Preview */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ barPosition: 'bottom' })}
                  aria-pressed={!isTopBar}
                  className={`rounded-[14px] p-2.5 border text-left ios-transition cursor-pointer ${
                    !isTopBar
                      ? 'bg-black/[0.03] dark:bg-white/[0.06]'
                      : 'border-black/[0.07] dark:border-white/[0.08] opacity-70'
                  }`}
                  style={!isTopBar ? { borderColor: accent.bg } : undefined}
                >
                  <div className="h-[62px] rounded-[10px] bg-[#ECEEF2] dark:bg-[#0D0E13] p-1.5 flex flex-col justify-between">
                    <div className="w-8 h-1.5 rounded-full bg-black/20 dark:bg-white/20 mx-auto" />
                    <div className="h-3 rounded-full bg-[#111318]/80 dark:bg-[#F4F4F6]/85" />
                  </div>
                  <p className="mt-2 text-[12px] font-medium text-center">Bottom Bar</p>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ barPosition: 'top' })}
                  aria-pressed={isTopBar}
                  className={`rounded-[14px] p-2.5 border text-left ios-transition cursor-pointer ${
                    isTopBar
                      ? 'bg-black/[0.03] dark:bg-white/[0.06]'
                      : 'border-black/[0.07] dark:border-white/[0.08] opacity-70'
                  }`}
                  style={isTopBar ? { borderColor: accent.bg } : undefined}
                >
                  <div className="h-[62px] rounded-[10px] bg-[#ECEEF2] dark:bg-[#0D0E13] p-1.5 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="w-8 h-1.5 rounded-full bg-black/20 dark:bg-white/20 mx-auto" />
                      <div className="h-3 rounded-full bg-[#111318]/80 dark:bg-[#F4F4F6]/85" />
                    </div>
                    <div className="h-1.5 w-3/4 mx-auto rounded-full bg-black/15 dark:bg-white/20" />
                  </div>
                  <p className="mt-2 text-[12px] font-medium text-center">Top Bar</p>
                </button>
              </div>

              {/* Native Toggle Row */}
              <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-medium">Move Bar to Top</p>
                  <p className="text-[11.5px] text-[#525866] dark:text-[#A1A1AA]">
                    Glides chrome without reloading your page
                  </p>
                </div>
                <IosToggleSwitch
                  checked={isTopBar}
                  onChange={() =>
                    onUpdateSettings({ barPosition: isTopBar ? 'bottom' : 'top' })
                  }
                  label="Move Bar to Top"
                  activeColor={toggleFill}
                />
              </div>
            </div>
          </section>

          {/* Tab Switcher Style */}
          <section className="space-y-2">
            <p className="px-2 text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              Tab Switcher Style
            </p>
            <div className="rounded-[18px] bg-white dark:bg-[#191B22] border border-black/[0.06] dark:border-white/[0.08] p-2">
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'grid', label: '2-Col Grid' },
                    { id: 'list', label: 'Compact List' },
                  ] as const
                ).map((opt) => {
                  const active = settings.tabSwitcherStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ tabSwitcherStyle: opt.id })}
                      className={`py-2 rounded-[12px] text-[13px] font-medium ios-transition cursor-pointer ${
                        active ? 'shadow-xs' : 'text-[#525866] dark:text-[#A1A1AA]'
                      }`}
                      style={active ? { backgroundColor: accent.bg, color: accent.ink } : undefined}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Privacy & Speed Toggles */}
          <section className="space-y-2">
            <p className="px-2 text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              Privacy &amp; Speed
            </p>
            <div className="rounded-[18px] bg-white dark:bg-[#191B22] border border-black/[0.06] dark:border-white/[0.08] divide-y divide-black/[0.06] dark:divide-white/[0.07]">
              <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13.5px] font-medium">Native Ad &amp; Tracker Shield</p>
                  <p className="text-[11px] font-mono text-[#525866] dark:text-[#A1A1AA]">
                    WKContentRuleList
                  </p>
                </div>
                <IosToggleSwitch
                  checked={settings.adShieldEnabled}
                  onChange={() =>
                    onUpdateSettings({ adShieldEnabled: !settings.adShieldEnabled })
                  }
                  label="Native Ad and Tracker Shield"
                  activeColor={toggleFill}
                />
              </div>

              <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13.5px] font-medium">Smart Tab Hibernation</p>
                  <p className="text-[11px] text-[#525866] dark:text-[#A1A1AA]">
                    Suspends idle WebKit processes
                  </p>
                </div>
                <IosToggleSwitch
                  checked={settings.smartHibernation}
                  onChange={() =>
                    onUpdateSettings({ smartHibernation: !settings.smartHibernation })
                  }
                  label="Smart Tab Hibernation"
                  activeColor={toggleFill}
                />
              </div>

              <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[13.5px] font-medium">Private Tab Default</p>
                  <p className="text-[11px] text-[#525866] dark:text-[#A1A1AA]">
                    Launch new links in ephemeral store
                  </p>
                </div>
                <IosToggleSwitch
                  checked={settings.privateTabDefault}
                  onChange={() =>
                    onUpdateSettings({ privateTabDefault: !settings.privateTabDefault })
                  }
                  label="Private Tab Default"
                  activeColor={toggleFill}
                />
              </div>
            </div>
          </section>

          {/* Appearance & App Icon Picker */}
          <section className="space-y-2 pb-4">
            <p className="px-2 text-[11.5px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              Appearance &amp; App Icon
            </p>
            <div className="rounded-[18px] bg-white dark:bg-[#191B22] border border-black/[0.06] dark:border-white/[0.08] p-3.5 space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`py-2 px-3 rounded-[12px] text-[13px] font-medium flex items-center justify-center gap-2 ios-transition cursor-pointer ${
                    settings.theme === 'dark'
                      ? 'bg-[#111318] dark:bg-[#F4F4F6] text-white dark:text-[#0B0C10]'
                      : 'bg-black/[0.04] dark:bg-white/[0.06] text-[#525866] dark:text-[#A1A1AA]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`py-2 px-3 rounded-[12px] text-[13px] font-medium flex items-center justify-center gap-2 ios-transition cursor-pointer ${
                    settings.theme === 'light'
                      ? 'bg-[#111318] text-white'
                      : 'bg-black/[0.04] dark:bg-white/[0.06] text-[#525866] dark:text-[#A1A1AA]'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 pt-1">
                {APP_ICON_META.map((icon) => {
                  const selected = settings.appIcon === icon.id;
                  return (
                    <button
                      key={icon.id}
                      type="button"
                      onClick={() => onUpdateSettings({ appIcon: icon.id })}
                      aria-label={`Select ${icon.name} app icon`}
                      aria-pressed={selected}
                      className="flex flex-col items-center gap-1.5 cursor-pointer group"
                    >
                      <span
                        className="p-1 rounded-[17px] ios-transition"
                        style={
                          selected
                            ? { boxShadow: `0 0 0 2px ${accent.bg}` }
                            : undefined
                        }
                      >
                        <AppIconMark
                          iconId={icon.id}
                          accentId={settings.accent}
                          theme={settings.theme}
                          size={44}
                        />
                      </span>
                      <span className="text-[10.5px] font-medium text-[#525866] dark:text-[#A1A1AA] truncate max-w-full">
                        {icon.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
