import React from 'react';
import { Wifi } from 'lucide-react';
import type { AccentId } from '../types/browser';
import { getAccentPalette } from '../utils/themeHelpers';

interface DynamicIslandProps {
  timeString: string;
  isLiveActivityActive: boolean;
  artwork?: string;
  trackTitle?: string;
  accentId: AccentId;
  onTapIsland: () => void;
  lightStatusText?: boolean;
}

export const DynamicIslandStatusBar: React.FC<DynamicIslandProps> = ({
  timeString,
  isLiveActivityActive,
  artwork,
  trackTitle,
  accentId,
  onTapIsland,
  lightStatusText = false,
}) => {
  const palette = getAccentPalette(accentId);
  const waveColor = accentId === 'monochrome' ? '#F4F4F6' : palette.darkBg;
  const textTone = lightStatusText
    ? 'text-white'
    : 'text-[#111318] dark:text-[#F4F4F6]';

  return (
    <div
      className={`relative z-50 flex items-center justify-between px-6 pt-3 pb-2 select-none shrink-0 ${textTone}`}
    >
      {/* Left: Live iOS Time */}
      <span className="text-[14px] font-semibold tracking-tight tabular-nums w-14">
        {timeString}
      </span>

      {/* Center: Authentic iPhone 16 Pro Dynamic Island */}
      <button
        type="button"
        onClick={onTapIsland}
        aria-label={
          isLiveActivityActive
            ? `Open Now Playing: ${trackTitle ?? 'Audio playing'}`
            : 'Open Now Playing audio controls'
        }
        data-testid="dynamic-island"
        data-active={isLiveActivityActive ? 'true' : 'false'}
        className={`relative flex items-center justify-between bg-[#050507] text-white rounded-full h-[32px] ios-transition transition-[width,padding,transform] active:scale-[0.97] ring-1 ring-white/[0.08] shadow-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
          isLiveActivityActive ? 'w-[172px] px-2' : 'w-[110px] px-3'
        }`}
      >
        {isLiveActivityActive ? (
          <>
            <span className="flex items-center gap-1.5 min-w-0">
              {artwork ? (
                <img
                  src={artwork}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-[6px] object-cover shrink-0 ring-1 ring-white/15"
                />
              ) : (
                <span className="w-5 h-5 rounded-[6px] bg-white/15 shrink-0" />
              )}
              <span className="text-[11px] font-medium text-white/85 truncate max-w-[84px]">
                {trackTitle ?? 'Playing'}
              </span>
            </span>

            {/* Crisp 3-bar animated waveform */}
            <span
              className="flex items-end gap-[2.5px] h-3 pr-1 shrink-0"
              aria-hidden="true"
            >
              <span
                className="w-[2.5px] h-3 rounded-full animate-eq-1"
                style={{ backgroundColor: waveColor }}
              />
              <span
                className="w-[2.5px] h-3 rounded-full animate-eq-2"
                style={{ backgroundColor: waveColor }}
              />
              <span
                className="w-[2.5px] h-3 rounded-full animate-eq-3"
                style={{ backgroundColor: waveColor }}
              />
            </span>
          </>
        ) : (
          <>
            <span className="w-2.5 h-2.5 rounded-full bg-[#12131A] ring-1 ring-white/[0.06]" />
            <span className="w-2 h-2 rounded-full bg-[#151822] ring-1 ring-indigo-300/20" />
          </>
        )}
      </button>

      {/* Right: Signal, 5G, Battery */}
      <div className="flex items-center justify-end gap-1.5 w-14">
        <div className="flex items-end gap-[1.5px] h-2.5" aria-hidden="true">
          <span className="w-[2px] h-1 rounded-xs bg-current opacity-90" />
          <span className="w-[2px] h-1.5 rounded-xs bg-current opacity-90" />
          <span className="w-[2px] h-2 rounded-xs bg-current opacity-90" />
          <span className="w-[2px] h-2.5 rounded-xs bg-current opacity-90" />
        </div>
        <Wifi className="w-3.5 h-3.5 stroke-[2.2]" aria-hidden="true" />
        <div
          className="relative flex items-center w-[22px] h-[11px] rounded-[3px] border border-current/45 p-[1.5px]"
          aria-hidden="true"
        >
          <div className="h-full w-[82%] rounded-[1.5px] bg-current" />
          <div className="absolute -right-[2.5px] top-1/2 -translate-y-1/2 w-[1.5px] h-1 rounded-r-xs bg-current/55" />
        </div>
      </div>
    </div>
  );
};
