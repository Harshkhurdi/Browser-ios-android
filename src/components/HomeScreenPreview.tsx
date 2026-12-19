import React from 'react';
import { Calendar, Camera, Compass, Folder, Mail, MessageSquare, Music, Settings } from 'lucide-react';
import { ASSETS, APP_ICON_META } from '../data/catalog';
import type { AccentId, AppIconId, ThemeMode } from '../types/browser';
import { AppIconMark } from './AppIcons';

interface HomeScreenPreviewProps {
  theme: ThemeMode;
  appIcon: AppIconId;
  accentId: AccentId;
  dateLabel: string;
  onLaunchBrowser: () => void;
}

const STATIC_APPS = [
  { id: 'mail', name: 'Mail', icon: Mail, darkBg: 'bg-[#1D2230]', lightBg: 'bg-[#E5ECF7]', ink: 'text-[#3B82F6]' },
  { id: 'cal', name: 'Calendar', icon: Calendar, darkBg: 'bg-[#251D1F]', lightBg: 'bg-[#F8EAEB]', ink: 'text-[#EF4444]' },
  { id: 'files', name: 'Files', icon: Folder, darkBg: 'bg-[#1A242D]', lightBg: 'bg-[#E6F0F8]', ink: 'text-[#0EA5E9]' },
  { id: 'settings', name: 'Settings', icon: Settings, darkBg: 'bg-[#22242A]', lightBg: 'bg-[#E8E9EE]', ink: 'text-[#71717A]' },
  { id: 'camera', name: 'Camera', icon: Camera, darkBg: 'bg-[#1E2026]', lightBg: 'bg-[#E9EAEE]', ink: 'text-[#A1A1AA]' },
  { id: 'notes', name: 'Messages', icon: MessageSquare, darkBg: 'bg-[#17281F]', lightBg: 'bg-[#E3F5EB]', ink: 'text-[#10B981]' },
  { id: 'music', name: 'Music', icon: Music, darkBg: 'bg-[#291B21]', lightBg: 'bg-[#FCE8EE]', ink: 'text-[#F43F5E]' },
  { id: 'safari', name: 'Maps', icon: Compass, darkBg: 'bg-[#1B2529]', lightBg: 'bg-[#E5F2F6]', ink: 'text-[#38BDF8]' },
];

export const HomeScreenPreview: React.FC<HomeScreenPreviewProps> = ({
  theme,
  appIcon,
  accentId,
  dateLabel,
  onLaunchBrowser,
}) => {
  const iconName = APP_ICON_META.find((m) => m.id === appIcon)?.name ?? 'Prism Slash';
  const wallpaper = theme === 'dark' ? ASSETS.wallpaperDark : ASSETS.wallpaperLight;

  return (
    <div className="relative flex-1 flex flex-col justify-between px-5 pt-4 pb-6 overflow-hidden ios-fade-enter">
      {/* Sequoia Wallpaper */}
      <img
        src={wallpaper}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
      />
      <div
        className={`absolute inset-0 pointer-events-none ${
          theme === 'dark' ? 'bg-black/22' : 'bg-white/12'
        }`}
      />

      {/* Top Date & Prism Widget */}
      <div className="relative z-10 space-y-5">
        <div className="flex items-stretch gap-3.5">
          {/* Calm iOS Widget */}
          <div className="flex-1 rounded-[24px] p-4 bg-white/75 dark:bg-[#141519]/72 backdrop-blur-2xl border border-black/[0.06] dark:border-white/[0.1] shadow-sm">
            <p className="text-[11px] font-medium text-[#525866] dark:text-[#A1A1AA]">
              {dateLabel}
            </p>
            <p className="mt-1 text-[22px] font-semibold tracking-tight text-[#111318] dark:text-[#F4F4F6] leading-tight">
              Quiet Focus
            </p>
            <p className="mt-3 text-[12px] text-[#525866] dark:text-[#A1A1AA]">
              3 spaces synced · WebKit ready
            </p>
          </div>

          {/* Highlighted Live App Launcher */}
          <button
            type="button"
            onClick={onLaunchBrowser}
            aria-label={`Open ${iconName} browser`}
            className="w-[104px] rounded-[24px] p-3 bg-white/75 dark:bg-[#141519]/72 backdrop-blur-2xl border border-black/[0.06] dark:border-white/[0.1] flex flex-col items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.97] ios-transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <AppIconMark iconId={appIcon} accentId={accentId} theme={theme} size={52} />
            <span className="text-[11px] font-medium text-[#111318] dark:text-[#F4F4F6] truncate max-w-full">
              {iconName}
            </span>
          </button>
        </div>

        {/* Clean 4-column iOS App Grid */}
        <div className="grid grid-cols-4 gap-x-4 gap-y-4 pt-1">
          {STATIC_APPS.map((app) => {
            const Icon = app.icon;
            return (
              <div key={app.id} className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-[56px] h-[56px] rounded-[15px] flex items-center justify-center border border-black/[0.05] dark:border-white/[0.08] shadow-xs ${
                    theme === 'dark' ? app.darkBg : app.lightBg
                  }`}
                >
                  <Icon className={`w-6 h-6 ${app.ink}`} strokeWidth={1.75} />
                </div>
                <span className="text-[11px] font-medium text-[#111318]/90 dark:text-[#F4F4F6]/90 tracking-tight">
                  {app.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Hint & Authentic iOS Frosted Dock */}
      <div className="relative z-10 space-y-3">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onLaunchBrowser}
            className="px-3.5 py-1.5 rounded-full text-[11px] font-medium bg-white/75 dark:bg-[#141519]/78 backdrop-blur-xl text-[#111318] dark:text-[#F4F4F6] border border-black/[0.06] dark:border-white/[0.1] hover:opacity-90 active:scale-[0.98] ios-transition cursor-pointer"
          >
            Tap {iconName} to open browser
          </button>
        </div>

        <div className="rounded-[28px] px-4 py-3 bg-white/65 dark:bg-[#141519]/68 backdrop-blur-2xl border border-black/[0.07] dark:border-white/[0.11] grid grid-cols-4 place-items-center gap-2">
          <button
            type="button"
            onClick={onLaunchBrowser}
            aria-label={`Launch ${iconName} from iOS Dock`}
            className="flex items-center justify-center rounded-[15px] hover:scale-105 active:scale-95 ios-transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
          >
            <AppIconMark iconId={appIcon} accentId={accentId} theme={theme} size={54} />
          </button>

          {[Mail, MessageSquare, Music].map((Icon, idx) => (
            <button
              key={idx}
              type="button"
              onClick={onLaunchBrowser}
              aria-label="Return to Prism Slash"
              className="w-[54px] h-[54px] rounded-[15px] bg-white/80 dark:bg-white/[0.08] border border-black/[0.05] dark:border-white/[0.08] flex items-center justify-center text-[#525866] dark:text-[#A1A1AA] hover:scale-105 active:scale-95 ios-transition cursor-pointer"
            >
              <Icon className="w-6 h-6" strokeWidth={1.75} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
