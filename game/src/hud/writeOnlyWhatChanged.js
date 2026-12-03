// The HUD is refreshed every frame, so it never rebuilds itself: each element remembers what it last
// showed and the page is written to only when a value actually changed.

export function make(tag, className, parent, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  if (parent) parent.appendChild(el);
  return el;
}

export function setText(el, text) {
  const s = text == null ? '' : String(text);
  if (el._mbText !== s) { el._mbText = s; el.textContent = s; return true; }
  return false;
}

export function setHtml(el, html) {
  if (el._mbHtml !== html) { el._mbHtml = html; el.innerHTML = html; return true; }
  return false;
}

export function setStyle(el, prop, value) {
  const key = '_mbS_' + prop;
  if (el[key] !== value) { el[key] = value; el.style.setProperty(prop, value); }
}

export function setAttr(el, name, value) {
  const key = '_mbA_' + name;
  const v = String(value);
  if (el[key] !== v) { el[key] = v; el.setAttribute(name, v); }
}

export function setClass(el, cls, on) {
  const key = '_mbC_' + cls;
  const v = !!on;
  if (el[key] !== v) { el[key] = v; el.classList.toggle(cls, v); }
}

// tone: 'bad' | 'warn' | 'good' | null -> one `tone-*` class.
export function setTone(el, tone) {
  const t = tone || '';
  if (el._mbTone === t) return;
  if (el._mbTone) el.classList.remove('tone-' + el._mbTone);
  if (t) el.classList.add('tone-' + t);
  el._mbTone = t;
}

export function setShown(el, on) { setClass(el, 'is-hidden', !on); }

// Places an absolutely positioned element at whole logical pixels.
export function setPlace(el, x, y) {
  setStyle(el, 'transform', `translate(${Math.round(x)}px, ${Math.round(y)}px)`);
}

export function caps(s) { return s == null ? '' : String(s).toUpperCase(); }

// "14:00" from a float hour, stepping in ten-minute ticks so the clock does not churn the page.
export function clockFace(hour) {
  const h = Math.floor(hour || 0) % 24;
  const m = Math.floor(((hour || 0) % 1) * 6) * 10;
  return `${h < 10 ? '0' : ''}${h}:${m < 10 ? '0' : ''}${m}`;
}
