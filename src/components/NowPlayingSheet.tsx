import React from 'react';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AMBIENT_TRACKS, LOCAL_TRACKS } from '../data/catalog';
import type {
  AccentId,
  BrowserTab,
  GlassVibrancy,
  MusicSourceTab,
  ThemeMode,
} from '../types/browser';
import { formatTime } from '../utils/browserEngine';
import { getAccentActionColors, getSheetSurfaceClass } from '../utils/themeHelpers';
import { EqualizerGlyph } from './AddressChrome';

interface NowPlayingSheetProps {
  isOpen: boolean;
  sourceTab: MusicSourceTab;
  onChangeSourceTab: (tab: MusicSourceTab) => void;
  activeTrackId: string;
  isPlaying: boolean;
  elapsedSec: number;
  volume: number;
  glassVibrancy: GlassVibrancy;
  theme: ThemeMode;
  accentId: AccentId;
  mediaTabs: BrowserTab[];
  onClose: () => void;
  onTogglePlay: () => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSelectTrack: (trackId: string, source: 'ambient' | 'local') => void;
  onSeek: (sec: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleTabAudioPlay: (tabId: string) => void;
  onToggleTabMute: (tabId: string) => void;
}

export const NowPlayingSheet: React.FC<NowPlayingSheetProps> = ({
  isOpen,
  sourceTab,
  onChangeSourceTab,
  activeTrackId,
  isPlaying,
  elapsedSec,
  volume,
  glassVibrancy,
  theme,
  accentId,
  mediaTabs,
  onClose,
  onTogglePlay,
  onNextTrack,
  onPrevTrack,
  onSelectTrack,
  onSeek,
  onVolumeChange,
  onToggleTabAudioPlay,
  onToggleTabMute,
}) => {
  if (!isOpen) return null;

  const accent = getAccentActionColors(accentId, theme);
  const sheetBg = getSheetSurfaceClass(glassVibrancy);

  const currentAmbient = AMBIENT_TRACKS.find((t) => t.id === activeTrackId);
  const currentLocal = LOCAL_TRACKS.find((t) => t.id === activeTrackId);
  const activeTrack = currentAmbient ?? currentLocal ?? AMBIENT_TRACKS[0];
  const duration = activeTrack.durationSec;

  const subtitle = currentAmbient
    ? `${currentAmbient.chordLabel} · ${currentAmbient.artist}`
    : currentLocal
      ? `${currentLocal.artist} · ${currentLocal.format}`
      : 'Prism Acoustic Engine';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Now Playing audio player"
      className="absolute inset-0 z-40 flex flex-col justify-end bg-black/45 backdrop-blur-xs ios-fade-enter"
    >
      <div
        className={`h-[calc(100%-56px)] rounded-t-[28px] border-t border-black/[0.08] dark:border-white/[0.12] flex flex-col overflow-hidden ios-sheet-enter ${sheetBg}`}
      >
        {/* Drag Handle + Header */}
        <div className="pt-2.5 pb-2 px-4 shrink-0">
          <div className="w-9 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-2.5" />
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#111318] dark:text-[#F4F4F6]">
              Now Playing
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Now Playing sheet"
              className="w-8 h-8 rounded-full bg-black/[0.06] dark:bg-white/[0.09] flex items-center justify-center text-[#525866] dark:text-[#A1A1AA] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 3 Clean Source Tabs */}
          <div
            className="mt-3 grid grid-cols-3 p-0.5 rounded-[11px] bg-black/[0.06] dark:bg-white/[0.08]"
            role="tablist"
            aria-label="Audio source"
          >
            {(
              [
                { id: 'ambient', label: 'Ambient Focus' },
                { id: 'local', label: 'On This iPhone' },
                { id: 'tabs', label: 'Browser Tabs' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={sourceTab === tab.id}
                onClick={() => onChangeSourceTab(tab.id)}
                className={`py-1.5 px-1 text-[11.5px] font-medium rounded-[9px] whitespace-nowrap truncate ios-transition cursor-pointer ${
                  sourceTab === tab.id
                    ? 'bg-white dark:bg-[#23252E] text-[#111318] dark:text-[#F4F4F6] shadow-xs'
                    : 'text-[#525866] dark:text-[#A1A1AA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Sheet Body */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-8 pt-2 space-y-5">
          {sourceTab !== 'tabs' ? (
            <>
              {/* Hero Artwork + Title */}
              <div className="flex items-center gap-4">
                <img
                  src={activeTrack.artwork}
                  alt={activeTrack.title}
                  referrerPolicy="no-referrer"
                  className="w-[82px] h-[82px] rounded-[16px] object-cover shrink-0 border border-black/[0.08] dark:border-white/[0.12] shadow-md"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[18px] font-semibold tracking-tight text-[#111318] dark:text-[#F4F4F6] truncate">
                    {activeTrack.title}
                  </p>
                  <p className="mt-0.5 text-[12.5px] text-[#525866] dark:text-[#A1A1AA] truncate">
                    {subtitle}
                  </p>
                  <p className="mt-2 text-[11px] font-mono text-[#525866] dark:text-[#A1A1AA]">
                    {isPlaying ? 'Synthesizing live · Web Audio' : 'Paused · Ready'}
                  </p>
                </div>
              </div>

              {/* Interactive Scrubber */}
              <div className="space-y-1.5">
                <input
                  type="range"
                  min={0}
                  max={duration}
                  value={Math.min(elapsedSec, duration)}
                  onChange={(e) => onSeek(Number(e.target.value))}
                  aria-label="Track playback position"
                  className="w-full h-1.5 rounded-full appearance-none bg-black/[0.1] dark:bg-white/[0.14] cursor-pointer"
                  style={{ accentColor: accent.bg }}
                />
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-[#525866] dark:text-[#A1A1AA]">
                  <span>{formatTime(elapsedSec)}</span>
                  <span>-{formatTime(Math.max(0, duration - elapsedSec))}</span>
                </div>
              </div>

              {/* Transport Controls (High-Contrast Play/Pause across all 5 palettes) */}
              <div className="flex items-center justify-center gap-7">
                <button
                  type="button"
                  onClick={onPrevTrack}
                  aria-label="Previous track"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#111318] dark:text-[#F4F4F6] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] ios-transition active:scale-95 cursor-pointer"
                >
                  <SkipBack className="w-5 h-5 fill-current" />
                </button>

                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
                  data-testid="music-play-pause"
                  className="w-14 h-14 rounded-full flex items-center justify-center shadow-md ios-transition active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/40"
                  style={{ backgroundColor: accent.bg, color: accent.ink }}
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={onNextTrack}
                  aria-label="Next track"
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#111318] dark:text-[#F4F4F6] hover:bg-black/[0.06] dark:hover:bg-white/[0.08] ios-transition active:scale-95 cursor-pointer"
                >
                  <SkipForward className="w-5 h-5 fill-current" />
                </button>
              </div>

              {/* Volume Slider */}
              <div className="flex items-center gap-3 px-1">
                <VolumeX className="w-4 h-4 text-[#525866] dark:text-[#A1A1AA] shrink-0" aria-hidden="true" />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(volume * 100)}
                  onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                  aria-label="Output volume"
                  className="flex-1 h-1.5 rounded-full appearance-none bg-black/[0.1] dark:bg-white/[0.14] cursor-pointer"
                  style={{ accentColor: accent.bg }}
                />
                <Volume2 className="w-4 h-4 text-[#525866] dark:text-[#A1A1AA] shrink-0" aria-hidden="true" />
              </div>

              {/* Up Next / Local Library List */}
              <div className="space-y-2 pt-1">
                <p className="text-[12px] font-medium text-[#525866] dark:text-[#A1A1AA]">
                  {sourceTab === 'ambient' ? 'Up Next · Ambient Focus' : 'On This iPhone · Lossless & Local'}
                </p>

                <div className="rounded-[16px] bg-white/80 dark:bg-[#191B22]/90 border border-black/[0.06] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
                  {sourceTab === 'ambient'
                    ? AMBIENT_TRACKS.map((track) => {
                        const selected = track.id === activeTrack.id;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => onSelectTrack(track.id, 'ambient')}
                            className="w-full px-3 py-2.5 flex items-center gap-3 text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.04] ios-transition cursor-pointer"
                          >
                            <img
                              src={track.artwork}
                              alt={track.title}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-[9px] object-cover shrink-0 border border-black/[0.07] dark:border-white/[0.1]"
                            />
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-[13.5px] font-medium truncate"
                                style={{ color: selected ? accent.text : undefined }}
                              >
                                {track.title}
                              </p>
                              <p className="text-[11.5px] text-[#525866] dark:text-[#A1A1AA] font-mono">
                                {track.chordLabel} · {formatTime(track.durationSec)}
                              </p>
                            </div>
                            {selected && isPlaying && <EqualizerGlyph color={accent.text} />}
                          </button>
                        );
                      })
                    : LOCAL_TRACKS.map((track) => {
                        const selected = track.id === activeTrack.id;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => onSelectTrack(track.id, 'local')}
                            className="w-full px-3 py-2.5 flex items-center gap-3 text-left hover:bg-black/[0.03] dark:hover:bg-white/[0.04] ios-transition cursor-pointer"
                          >
                            <img
                              src={track.artwork}
                              alt={track.title}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-[9px] object-cover shrink-0 border border-black/[0.07] dark:border-white/[0.1]"
                            />
                            <div className="min-w-0 flex-1">
                              <p
                                className="text-[13.5px] font-medium truncate"
                                style={{ color: selected ? accent.text : undefined }}
                              >
                                {track.title}
                              </p>
                              <p className="text-[11px] font-mono text-[#525866] dark:text-[#A1A1AA] truncate">
                                {track.artist} · {track.format} · {track.bitrate}
                              </p>
                            </div>
                            {selected && isPlaying && <EqualizerGlyph color={accent.text} />}
                          </button>
                        );
                      })}
                </div>
              </div>
            </>
          ) : (
            /* Browser Tabs Media Controller */
            <div className="space-y-3 pt-1">
              <p className="text-[12px] font-medium text-[#525866] dark:text-[#A1A1AA]">
                Active WebKit Audio Sessions
              </p>

              {mediaTabs.length === 0 ? (
                <div className="rounded-[16px] p-5 text-center border border-black/[0.06] dark:border-white/[0.08] bg-white/75 dark:bg-[#191B22]/90">
                  <p className="text-[13.5px] font-medium text-[#111318] dark:text-[#F4F4F6]">
                    No web tabs with active media
                  </p>
                  <p className="mt-1 text-[12px] text-[#525866] dark:text-[#A1A1AA]">
                    Open Motion Reel in the Design space to control tab playback here.
                  </p>
                </div>
              ) : (
                <div className="rounded-[16px] bg-white/80 dark:bg-[#191B22]/90 border border-black/[0.06] dark:border-white/[0.08] divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                  {mediaTabs.map((tab) => {
                    const playing = tab.isAudioPlaying && !tab.isMuted;
                    return (
                      <div key={tab.id} className="p-3.5 flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-[13.5px] font-medium text-[#111318] dark:text-[#F4F4F6] truncate">
                              {tab.title}
                            </p>
                            {playing && <EqualizerGlyph color={accent.text} />}
                          </div>
                          <p className="text-[11.5px] font-mono text-[#525866] dark:text-[#A1A1AA] truncate">
                            {tab.domain} · {playing ? 'Playing' : tab.isMuted ? 'Muted' : 'Paused'}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleTabAudioPlay(tab.id)}
                            aria-label={playing ? `Pause ${tab.title}` : `Play ${tab.title}`}
                            className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                            style={{ backgroundColor: accent.bg, color: accent.ink }}
                          >
                            {playing ? (
                              <Pause className="w-4 h-4 fill-current" />
                            ) : (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onToggleTabMute(tab.id)}
                            aria-label={tab.isMuted ? `Unmute ${tab.title}` : `Mute ${tab.title}`}
                            className="w-9 h-9 rounded-full bg-black/[0.06] dark:bg-white/[0.09] flex items-center justify-center text-[#111318] dark:text-[#F4F4F6] cursor-pointer"
                          >
                            {tab.isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
