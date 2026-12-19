import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_FAVORITES, DEFAULT_SETTINGS, INITIAL_TABS } from '../data/catalog';
import {
  buildDesignSpecJson,
  closeTabAndResolveActive,
  createNewTab,
  formatTime,
  fuzzySearchAll,
  getVisibleTabs,
  goBackTab,
  goForwardTab,
  navigateTab,
  resolveSiteFromInput,
  toggleMuteTab,
  togglePinTab,
} from './browserEngine';

test('formatTime formats tabular mm:ss accurately', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(65), '1:05');
  assert.equal(formatTime(284), '4:44');
  assert.equal(formatTime(-10), '0:00');
});

test('navigateTab pushes history and supports back/forward without mutating other tabs', () => {
  const afterNav = navigateTab(INITIAL_TABS, 'tab-eng-start', 'wkwebview');
  const updated = afterNav.find((t) => t.id === 'tab-eng-start')!;
  assert.equal(updated.pageKey, 'wkwebview');
  assert.equal(updated.domain, 'developer.apple.com');
  assert.equal(updated.history.length, 2);
  assert.equal(updated.historyIndex, 1);

  const afterBack = goBackTab(afterNav, 'tab-eng-start');
  const backed = afterBack.find((t) => t.id === 'tab-eng-start')!;
  assert.equal(backed.pageKey, 'start');
  assert.equal(backed.historyIndex, 0);

  const afterForward = goForwardTab(afterBack, 'tab-eng-start');
  const forwarded = afterForward.find((t) => t.id === 'tab-eng-start')!;
  assert.equal(forwarded.pageKey, 'wkwebview');
  assert.equal(forwarded.historyIndex, 1);
});

test('getVisibleTabs isolates Spaces and Private tabs and orders pinned tabs first', () => {
  const engTabs = getVisibleTabs(INITIAL_TABS, 'engineering', false);
  assert.equal(engTabs.length, 4);
  assert.equal(engTabs[0].pinned, true);
  assert.equal(engTabs[1].pinned, true);
  assert.equal(engTabs[2].pinned, false);

  const designTabs = getVisibleTabs(INITIAL_TABS, 'design', false);
  assert.equal(designTabs.length, 2);
  assert.equal(designTabs[0].pageKey, 'motion-reel');

  const privTabs = getVisibleTabs(INITIAL_TABS, 'engineering', true);
  assert.equal(privTabs.length, 1);
  assert.equal(privTabs[0].isPrivate, true);
});

test('closing the last tab in a space spawns a fresh start tab instead of leaving empty state', () => {
  const privTab = createNewTab('engineering', true, 'only');
  const res = closeTabAndResolveActive([privTab], privTab.id, privTab.id, 'engineering', true);
  assert.equal(res.tabs.length, 1);
  assert.equal(res.tabs[0].pageKey, 'start');
  assert.equal(res.tabs[0].isPrivate, true);
  assert.equal(res.activeTabId, res.tabs[0].id);
});

test('togglePinTab and toggleMuteTab update target tab cleanly', () => {
  const pinned = togglePinTab(INITIAL_TABS, 'tab-eng-lin');
  assert.equal(pinned.find((t) => t.id === 'tab-eng-lin')?.pinned, true);

  const muted = toggleMuteTab(INITIAL_TABS, 'tab-des-reel');
  const reel = muted.find((t) => t.id === 'tab-des-reel')!;
  assert.equal(reel.isMuted, true);
  assert.equal(reel.isAudioPlaying, false);
});

test('fuzzySearchAll ranks matching open tabs, favorites, and direct URLs', () => {
  const motionResults = fuzzySearchAll('motion', INITIAL_TABS, DEFAULT_FAVORITES, false);
  assert.ok(motionResults.length > 0);
  assert.equal(motionResults[0].pageKey, 'motion-reel');

  const urlResults = fuzzySearchAll('swift.org', INITIAL_TABS, DEFAULT_FAVORITES, false);
  assert.equal(urlResults[0].kind, 'direct-url');
  assert.equal(urlResults[0].url, 'https://swift.org');

  const resolved = resolveSiteFromInput('wkwebview');
  assert.equal(resolved.pageKey, 'wkwebview');
});

test('buildDesignSpecJson reflects live settings including barPosition and SwiftUI material', () => {
  const spec = buildDesignSpecJson({
    ...DEFAULT_SETTINGS,
    barPosition: 'top',
    theme: 'light',
    accent: 'ios-blue',
    glassVibrancy: 'thin',
    appIcon: 'kinetic-arc',
  }) as {
    activeConfiguration: {
      barPosition: string;
      theme: string;
      swiftUIMaterial: string;
      appIcon: { id: string };
      accent: { id: string };
    };
  };

  assert.equal(spec.activeConfiguration.barPosition, 'top');
  assert.equal(spec.activeConfiguration.theme, 'light');
  assert.equal(spec.activeConfiguration.swiftUIMaterial, '.thinMaterial');
  assert.equal(spec.activeConfiguration.appIcon.id, 'kinetic-arc');
  assert.equal(spec.activeConfiguration.accent.id, 'ios-blue');
});
