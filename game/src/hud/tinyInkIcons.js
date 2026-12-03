// Madderbeck's handful of tiny HUD icons, drawn as inline SVG. Fills come from hud.css classes
// (ic-red, ic-blue, ic-yellow, ic-ink, ic-cur) so every colour stays in tokens.css.

const svg = (vb, w, h, body, cls = '') =>
  `<svg class="ic ${cls}" viewBox="${vb}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`;

const drop = (x, y) => `M${x + 3} ${y}C${x + 3} ${y} ${x} ${y + 4} ${x} ${y + 6.2}A3 3 0 0 0 ${x + 6} ${y + 6.2}C${x + 6} ${y + 4} ${x + 3} ${y} ${x + 3} ${y}Z`;

// The mark: three dye drops, madder, woad and weld.
export const DROPS = svg('-0.6 -0.6 17.2 11.6', 17, 12,
  `<path class="ic-red ic-edge" d="${drop(0, 1.4)}"/>` +
  `<path class="ic-blue ic-edge" d="${drop(5, 0)}"/>` +
  `<path class="ic-yellow ic-edge" d="${drop(10, 1.4)}"/>`, 'ic-drops');

export const PAUSE = svg('0 0 8 8', 7, 7, '<rect class="ic-cur" x="1" y="0.5" width="2.2" height="7" rx="0.5"/><rect class="ic-cur" x="4.8" y="0.5" width="2.2" height="7" rx="0.5"/>');

export const SKIP = svg('0 0 8 8', 6, 6, '<path class="ic-cur" d="M0.5 0.6L4.4 4L0.5 7.4Z"/><path class="ic-cur" d="M3.8 0.6L7.7 4L3.8 7.4Z"/>');

export const ARROW_DOWN = svg('0 0 8 8', 6, 6, '<path class="ic-cur" d="M0.6 2L4 6.4L7.4 2Z"/>');

const SUN = '<circle class="ic-yellow" cx="5" cy="5" r="2.2"/>' +
  '<g class="ic-line-yellow"><path d="M5 0.4V1.6M5 8.4V9.6M0.4 5H1.6M8.4 5H9.6M1.8 1.8L2.6 2.6M7.4 7.4L8.2 8.2M8.2 1.8L7.4 2.6M1.8 8.2L2.6 7.4"/></g>';
const CLOUD = '<path class="ic-cloud" d="M2.4 6.2A1.7 1.7 0 0 1 2.6 2.9A2.3 2.3 0 0 1 7 2.6A1.8 1.8 0 0 1 7.6 6.2Z"/>';

export const WEATHER = {
  fair: svg('0 0 10 10', 10, 10, SUN),
  drought: svg('0 0 10 10', 10, 10, SUN.replace('r="2.2"', 'r="2.6"').replace(/ic-yellow"/, 'ic-orange"')),
  rain: svg('0 0 10 10', 10, 10, CLOUD + '<g class="ic-line-water"><path d="M3 7.4L2.5 9.2M5.2 7.4L4.7 9.2M7.3 7.4L6.8 9.2"/></g>'),
  spate: svg('0 0 10 10', 10, 10, '<g class="ic-line-water"><path d="M0.6 3Q2 1.8 3.4 3T6.2 3T9.4 3M0.6 5.6Q2 4.4 3.4 5.6T6.2 5.6T9.4 5.6M0.6 8.2Q2 7 3.4 8.2T6.2 8.2T9.4 8.2"/></g>'),
  frost: svg('0 0 10 10', 10, 10, '<g class="ic-line-water"><path d="M5 0.6V9.4M1.2 2.8L8.8 7.2M8.8 2.8L1.2 7.2"/></g>'),
  snow: svg('0 0 10 10', 10, 10, CLOUD + '<circle class="ic-linen" cx="3" cy="8.4" r="0.8"/><circle class="ic-linen" cx="5.2" cy="9" r="0.8"/><circle class="ic-linen" cx="7.3" cy="8.4" r="0.8"/>'),
};

// A warning mark for the forecast card and banner: a drop with a bar and a dot.
export const ALARM = svg('0 0 10 12', 9, 11, `<path class="ic-cur" d="${drop(2, 1)}"/>` +
  '<rect class="ic-ink-on" x="4.4" y="4.2" width="1.2" height="3" rx="0.4"/><circle class="ic-ink-on" cx="5" cy="8.6" r="0.7"/>', 'ic-alarm');

export const CROSS = svg('0 0 8 8', 6, 6, '<path class="ic-line-cur" d="M1.5 1.5L6.5 6.5M6.5 1.5L1.5 6.5"/>');
