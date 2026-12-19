import React from 'react';
import type { AccentId, AppIconId, ThemeMode } from '../types/browser';
import { getAccentPalette } from '../utils/themeHelpers';

interface AppIconMarkProps {
  iconId: AppIconId;
  accentId: AccentId;
  theme: ThemeMode;
  size?: number;
  variant?: 'squircle' | 'glyph';
  className?: string;
}

export function getIconColors(accentId: AccentId, theme: ThemeMode) {
  const palette = getAccentPalette(accentId);
  const isMono = accentId === 'monochrome';
  const bgTop = theme === 'dark' ? '#1A1C23' : '#FFFFFF';
  const bgBottom = theme === 'dark' ? '#0D0E13' : '#ECEDF2';
  const strokeMain = isMono
    ? theme === 'dark'
      ? '#F4F4F6'
      : '#111318'
    : theme === 'dark'
      ? palette.darkBg
      : palette.lightBg;
  const secondaryTone = theme === 'dark' ? '#A1A1AA' : '#525866';
  const glassFill = isMono
    ? theme === 'dark'
      ? 'rgba(244,244,246,0.16)'
      : 'rgba(17,19,24,0.11)'
    : theme === 'dark'
      ? `${palette.darkBg}2E`
      : `${palette.lightBg}24`;

  return { bgTop, bgBottom, strokeMain, secondaryTone, glassFill };
}

export const AppIconMark: React.FC<AppIconMarkProps> = ({
  iconId,
  accentId,
  theme,
  size = 44,
  variant = 'squircle',
  className = '',
}) => {
  const { bgTop, bgBottom, strokeMain, secondaryTone, glassFill } = getIconColors(accentId, theme);
  const gradId = `icon-bg-${iconId}-${variant}-${size}`;
  const borderStroke = theme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(17,19,24,0.10)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {variant === 'squircle' && (
        <>
          <defs>
            <linearGradient id={gradId} x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={bgTop} />
              <stop offset="100%" stopColor={bgBottom} />
            </linearGradient>
          </defs>
          <rect
            x="1"
            y="1"
            width="62"
            height="62"
            rx="15"
            fill={`url(#${gradId})`}
            stroke={borderStroke}
            strokeWidth="1.25"
          />
        </>
      )}

      {iconId === 'prism-slash' && (
        <g>
          {/* Back diagonal translucent glass plane */}
          <path
            d="M27.5 14L44.5 14L31.5 50L14.5 50L27.5 14Z"
            fill={glassFill}
            stroke={secondaryTone}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Front overlapping diagonal plane */}
          <path
            d="M34.5 14L50 14L37 50L21.5 50L34.5 14Z"
            fill={strokeMain}
            fillOpacity={theme === 'dark' ? '0.92' : '0.9'}
          />
          {/* Precision optical slash highlight */}
          <line
            x1="34.8"
            y1="15.5"
            x2="22.8"
            y2="48.5"
            stroke={theme === 'dark' ? '#0B0C10' : '#FFFFFF'}
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {iconId === 'kinetic-arc' && (
        <g>
          {/* Precision outer open ring */}
          <path
            d="M46.8 20.6A18.5 18.5 0 1 0 49.6 37.5"
            stroke={strokeMain}
            strokeWidth="4.4"
            strokeLinecap="round"
          />
          {/* Inner subtle secondary arc */}
          <path
            d="M41.2 24.4A11.5 11.5 0 1 0 42.8 35.8"
            stroke={secondaryTone}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          {/* Forward precision notch */}
          <path
            d="M36 28L49 28L43.5 34.5"
            stroke={strokeMain}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {iconId === 'velo-monolith' && (
        <g>
          {/* Left folded chevron facet */}
          <path
            d="M17 17L32 47L24 47L13 25L17 17Z"
            fill={glassFill}
            stroke={secondaryTone}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Right primary monolith ribbon */}
          <path
            d="M47 17L51 25L36.5 47L27.5 47L47 17Z"
            fill={strokeMain}
          />
          {/* Crisp top bridge bevel */}
          <path
            d="M27.5 47L32 39.5L36.5 47H27.5Z"
            fill={theme === 'dark' ? '#0B0C10' : '#FFFFFF'}
            fillOpacity="0.24"
          />
        </g>
      )}

      {iconId === 'pure-aperture' && (
        <g>
          {/* Outer optical housing ring */}
          <circle
            cx="32"
            cy="32"
            r="19"
            stroke={secondaryTone}
            strokeWidth="1.4"
            strokeOpacity="0.55"
          />
          {/* 4 minimal negative-space aperture blades */}
          <path
            d="M32 13A19 19 0 0 1 49.5 24.5L38 24.5A8 8 0 0 0 32 24V13Z"
            fill={strokeMain}
          />
          <path
            d="M51 32A19 19 0 0 1 39.5 49.5L39.5 38A8 8 0 0 0 40 32H51Z"
            fill={strokeMain}
            fillOpacity="0.72"
          />
          <path
            d="M32 51A19 19 0 0 1 14.5 39.5L26 39.5A8 8 0 0 0 32 40V51Z"
            fill={strokeMain}
          />
          <path
            d="M13 32A19 19 0 0 1 24.5 14.5L24.5 26A8 8 0 0 0 24 32H13Z"
            fill={strokeMain}
            fillOpacity="0.72"
          />
          {/* Calm negative-space core */}
          <circle cx="32" cy="32" r="4.5" stroke={strokeMain} strokeWidth="2" />
        </g>
      )}
    </svg>
  );
};

export function getStandaloneIconSvg(
  iconId: AppIconId,
  accentId: AccentId,
  theme: ThemeMode,
): string {
  const { bgTop, bgBottom, strokeMain, secondaryTone, glassFill } = getIconColors(accentId, theme);
  const borderStroke = theme === 'dark' ? 'rgba(255,255,255,0.14)' : 'rgba(17,19,24,0.10)';
  const slashHighlight = theme === 'dark' ? '#0B0C10' : '#FFFFFF';

  const bodyByIcon: Record<AppIconId, string> = {
    'prism-slash': `
    <path d="M27.5 14L44.5 14L31.5 50L14.5 50L27.5 14Z" fill="${glassFill}" stroke="${secondaryTone}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M34.5 14L50 14L37 50L21.5 50L34.5 14Z" fill="${strokeMain}" fill-opacity="0.92"/>
    <line x1="34.8" y1="15.5" x2="22.8" y2="48.5" stroke="${slashHighlight}" stroke-opacity="0.4" stroke-width="1.2" stroke-linecap="round"/>`,
    'kinetic-arc': `
    <path d="M46.8 20.6A18.5 18.5 0 1 0 49.6 37.5" stroke="${strokeMain}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M41.2 24.4A11.5 11.5 0 1 0 42.8 35.8" stroke="${secondaryTone}" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.65"/>
    <path d="M36 28L49 28L43.5 34.5" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
    'velo-monolith': `
    <path d="M17 17L32 47L24 47L13 25L17 17Z" fill="${glassFill}" stroke="${secondaryTone}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M47 17L51 25L36.5 47L27.5 47L47 17Z" fill="${strokeMain}"/>
    <path d="M27.5 47L32 39.5L36.5 47H27.5Z" fill="${slashHighlight}" fill-opacity="0.24"/>`,
    'pure-aperture': `
    <circle cx="32" cy="32" r="19" stroke="${secondaryTone}" stroke-width="1.4" stroke-opacity="0.55"/>
    <path d="M32 13A19 19 0 0 1 49.5 24.5L38 24.5A8 8 0 0 0 32 24V13Z" fill="${strokeMain}"/>
    <path d="M51 32A19 19 0 0 1 39.5 49.5L39.5 38A8 8 0 0 0 40 32H51Z" fill="${strokeMain}" fill-opacity="0.72"/>
    <path d="M32 51A19 19 0 0 1 14.5 39.5L26 39.5A8 8 0 0 0 32 40V51Z" fill="${strokeMain}"/>
    <path d="M13 32A19 19 0 0 1 24.5 14.5L24.5 26A8 8 0 0 0 24 32H13Z" fill="${strokeMain}" fill-opacity="0.72"/>
    <circle cx="32" cy="32" r="4.5" stroke="${strokeMain}" stroke-width="2"/>`,
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="bg" x1="32" y1="0" x2="32" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${bgTop}"/>
      <stop offset="100%" stop-color="${bgBottom}"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="62" height="62" rx="15" fill="url(#bg)" stroke="${borderStroke}" stroke-width="1.25"/>${bodyByIcon[iconId]}
</svg>`;
}
