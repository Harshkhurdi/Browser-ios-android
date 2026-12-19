import { ACCENT_PALETTES } from '../data/catalog';
import type { AccentId, AccentPalette, GlassVibrancy, ThemeMode } from '../types/browser';

export function getAccentPalette(accentId: AccentId): AccentPalette {
  return ACCENT_PALETTES.find((a) => a.id === accentId) ?? ACCENT_PALETTES[0];
}

export function getAccentActionColors(accentId: AccentId, theme: ThemeMode): {
  bg: string;
  ink: string;
  text: string;
} {
  const p = getAccentPalette(accentId);
  return theme === 'dark'
    ? { bg: p.darkBg, ink: p.darkInk, text: p.darkText }
    : { bg: p.lightBg, ink: p.lightInk, text: p.lightText };
}

export function getGlassChromeClass(vibrancy: GlassVibrancy, isPrivate = false): string {
  if (isPrivate) {
    if (vibrancy === 'solid') {
      return 'bg-[#121216] dark:bg-[#121216] text-[#F4F4F6] border-white/12';
    }
    return 'bg-[#121216]/86 backdrop-blur-2xl text-[#F4F4F6] border-white/12';
  }

  switch (vibrancy) {
    case 'ultra-thin':
      return 'bg-white/74 dark:bg-[#141519]/74 backdrop-blur-2xl border-black/[0.08] dark:border-white/[0.1]';
    case 'thin':
      return 'bg-white/88 dark:bg-[#141519]/88 backdrop-blur-xl border-black/[0.09] dark:border-white/[0.11]';
    case 'solid':
      return 'bg-white dark:bg-[#16181D] border-black/[0.09] dark:border-white/[0.1]';
  }
}

export function getSheetSurfaceClass(vibrancy: GlassVibrancy): string {
  switch (vibrancy) {
    case 'ultra-thin':
      return 'bg-[#F7F8FA]/88 dark:bg-[#121318]/86 backdrop-blur-2xl';
    case 'thin':
      return 'bg-[#F7F8FA]/94 dark:bg-[#121318]/93 backdrop-blur-xl';
    case 'solid':
      return 'bg-[#F7F8FA] dark:bg-[#121318]';
  }
}
