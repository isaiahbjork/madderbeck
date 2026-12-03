// Puts the whole HUD into the frame once, and refreshes every part of it each frame.
// The bars and the dock sit around the map; the overlay holds the few small things that float on it.
import * as topBar from './topBarResourcesAndDate.js';
import * as dock from './dockForecastAndBeck.js';
import * as bottomBar from './bottomBarScaleAndNews.js';
import * as stainFront from './stainFrontMarker.js';
import * as tags from './nameAndJobTags.js';
import * as banner from './bannerOverTheMap.js';
import * as inspector from './inspectorCard.js';
import * as tooltip from './placementTooltip.js';
import * as buildMenu from './buildMenuOverTheMap.js';

// Overlay order is stacking order (later lies over earlier). Refresh order matters too: the banner,
// the menu and the stain front are placed before the tags and the placement card, which step around them.
const OVERLAY_PARTS = [stainFront, tags, banner, inspector, tooltip, buildMenu];
const PARTS = [topBar, dock, bottomBar, banner, buildMenu, stainFront, tags, inspector, tooltip];
const warned = new Set();
let mounted = false;

export function mountHud(game) {
  const $ = (id) => document.getElementById(id);
  const overlay = $('overlay');
  if (overlay) overlay.classList.add('hud-overlay');
  if ($('topbar')) topBar.mount($('topbar'), game);
  if ($('dock')) dock.mount($('dock'), game);
  if ($('bottombar')) bottomBar.mount($('bottombar'), game);
  if (overlay) for (const part of OVERLAY_PARTS) part.mount(overlay, game);
  mounted = true;
}

export function refreshHud(game) {
  if (!mounted) return;
  for (const part of PARTS) {
    try { part.refresh(game); } catch (e) {
      if (!warned.has(part)) { warned.add(part); console.warn('HUD part failed to refresh', e); }
    }
  }
}
