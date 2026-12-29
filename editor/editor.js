/* Register Level editor: the page. All Markdown work happens in core.js. */
{
const C = RLCore(window.markdownit, window.markdownitFootnote);
const $ = (id) => document.getElementById(id), app = $('app'), view = $('view'), dlg = $('dlg'), menu = $('menu');
const DESIGNS = ['baseline', 'workbench', 'datasheet', 'marginalia', 'sheet'], MAC = /Mac|iP/.test(navigator.platform || ''), MOD = MAC ? '\u2318' : 'Ctrl ';
const svg = (d, s = 16) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  grip: '<path d="M9 6v.01M9 12v.01M9 18v.01M15 6v.01M15 12v.01M15 18v.01" stroke-width="2.6"/>', plus: '<path d="M12 5v14M5 12h14"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', moon: '<path d="M20 13.5A8 8 0 1 1 10.5 4a6.5 6.5 0 0 0 9.5 9.5z"/>', more: '<path d="M5 12v.01M12 12v.01M19 12v.01" stroke-width="2.6"/>',
  clip: '<path d="M20 11.5l-8 8a5 5 0 0 1-7-7l8.500-8.500a3.300 3.300 0 0 1 4.700 4.700L9.800 17a1.600 1.600 0 0 1-2.300-2.300L15 7.200"/>', undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  quote: '<path d="M5 5v14M10 8h10M10 12h10M10 16h6"/>', link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 6 6l1-1"/>', code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>', bullets: '<path d="M9 6h11M9 12h11M9 18h11M4 6v.01M4 12v.01M4 18v.01"/>', numbers: '<path d="M10 6h10M10 12h10M10 18h10M4 4.500l1.500-.8V9M3.800 14.200c.8-1 2.700-.7 2.700.6 0 1.200-2.700 1.700-2.700 3.200h2.900"/>', tasks: '<rect x="3" y="5" width="6" height="6" rx="1"/><path d="M4 17l2 2 3-4M13 8h8M13 17h8"/>', file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>', list: '<path d="M4 6h16M4 12h10M4 18h13"/>'
};
const NAMES = { heading: 'Heading', paragraph: 'Paragraph', bullets: 'Bulleted list', numbers: 'Numbered list', tasks: 'Task list', code: 'Code', register: 'Register diagram', table: 'Table', image: 'Image', file: 'File link', alert: 'Callout', quote: 'Quote', divider: 'Divider', details: 'Collapsible section', raw: 'Markdown', frontmatter: 'Post details' };
const LEDSVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 230" font-family="system-ui,sans-serif" font-size="15"><rect width="720" height="230" fill="#fff"/><g fill="none" stroke="#1e1e1e" stroke-width="1.5"><rect x="130" y="34" width="120" height="48" rx="4"/><rect x="290" y="34" width="120" height="48" rx="4"/><rect x="450" y="34" width="120" height="48" rx="4"/><path d="M250 58h40M410 58h40M430 126V66M424 74l6-8 6 8"/></g><rect x="130" y="158" width="120" height="48" rx="4" fill="#1e1e1e"/><g fill="#1e1e1e"><text x="24" y="63" font-weight="700">ODR</text><text x="24" y="187" font-weight="700">BSRR</text><g text-anchor="middle"><text x="190" y="63">read</text><text x="350" y="63">change</text><text x="510" y="63">write</text><text x="430" y="146" fill="#5c5c5c">an interrupt here is overwritten</text></g></g><text x="190" y="187" text-anchor="middle" fill="#fff">write</text></svg>';

const S = { src: '', path: '', repo: 'Shubhayang6/tech-blog', branch: 'main', message: '', description: '', people: [], files: [], view: 'blocks', design: 'baseline', theme: null, base: '', sent: false, allow: false, auto: false };
let doc = null, ok = true, undo = [], redo = [], lastEdit = 0, ses = null, sel = 0, urls = new Map(), Down = null;
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const esc = C.esc, dirOf = (f) => (C.checkFile(f.name, 0).kind === 'image' ? 'images/' : 'files/') + f.name;
const size = (n) => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(1) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
const say = (t) => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = t; }, 30); };
let toastT;
function toast(text, act, run, stay) {
  const t = $('toast'); t.textContent = ''; t.append(el('<span></span>')); t.firstChild.textContent = text;
  if (act) { const b = el('<button type="button"></button>'); b.textContent = act; b.onclick = () => { t.classList.remove('on'); run(); }; t.append(b); }
  if (stay || act) { const x = el('<button type="button" aria-label="Dismiss">\u00d7</button>'); x.onclick = () => t.classList.remove('on'); t.append(x); }
  t.classList.add('on'); clearTimeout(toastT); if (!stay && !act) toastT = setTimeout(() => t.classList.remove('on'), 4000);
}

/* ---- Keeping drafts in this browser ---- */
const Store = {
  db: null, rev: null, busy: Promise.resolve(), timer: 0, paused: false,
  open() { return new Promise((yes, no) => { const r = indexedDB.open('register-level-editor', 1); r.onupgradeneeded = () => r.result.createObjectStore('drafts', { keyPath: 'id' }); r.onsuccess = () => yes(this.db = r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); }); },
  run(mode, f) { return new Promise((yes, no) => { const t = this.db.transaction('drafts', mode), s = t.objectStore('drafts'); let out; f(s, (v) => { out = v; }); t.oncomplete = () => yes(out); t.onerror = t.onabort = () => no(t.error || new Error('Storage stopped')); }); },
  get(id) { return this.run('readonly', (s, put) => { s.get(id).onsuccess = (e) => put(e.target.result); }); },
  all() { return this.run('readonly', (s, put) => { s.getAll().onsuccess = (e) => put(e.target.result); }); },
  record() { const { view: _, ...keep } = S; return { ...keep, time: Date.now() }; },
  soon() { if (this.paused) return; status('Saving\u2026'); clearTimeout(this.timer); this.timer = setTimeout(() => this.save(), 400); },
  save(force) {
    clearTimeout(this.timer);
    return this.busy = this.busy.then(async () => {
      if (this.paused && !force) return;
      try {
        if (!this.db) await this.open();
        const rev = Date.now() + '-' + Math.random().toString(36).slice(2); let clash = null;
        await this.run('readwrite', (s) => { s.get('current').onsuccess = (e) => { const c = e.target.result; if (!force && c && c.rev !== this.rev) { clash = c; return; } s.put({ ...this.record(), id: 'current', rev }); }; });
        if (clash) return conflict(clash);
        this.rev = rev; status('Saved in this browser'); if ($('banner').dataset.k === 'save') banner();
        if (bus) bus.postMessage(rev);
      } catch (err) { status('Not saved', true); banner('save', 'This browser could not save your draft' + (/quota/i.test(err && err.name || '') ? ' because its storage is full' : '') + '. You can keep writing, but download a copy before you close the page.', [['Download .zip', () => saveZip()], ['Try again', () => this.save()]]); }
    });
  },
  async archive(label, rec) { if (!this.db) return false; try { const r = rec || this.record(); await this.run('readwrite', (s) => s.put({ ...r, id: 'copy-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6), label })); return true; } catch (e) { return false; } }
};
let bus = null; try { bus = new BroadcastChannel('register-level-editor'); bus.onmessage = async () => { try { const c = await Store.get('current'); if (c && c.rev !== Store.rev && !Store.paused) conflict(c); } catch (e) { /* the next save reports it */ } }; } catch (e) { /* the save check still finds other tabs */ }
function status(t, bad) { const s = $('saved'); if (s.textContent !== t) s.textContent = t; s.classList.toggle('bad', !!bad); s.setAttribute('role', bad ? 'alert' : 'none'); }
function banner(k, text, acts) {
  const b = $('banner'); b.textContent = ''; b.dataset.k = k || ''; if (!k) return;
  const d = el('<div class="ban" role="alert"><p></p><div class="row2"></div></div>'); d.firstChild.textContent = text;
  acts.forEach(([t, f]) => { const x = el('<button type="button" class="btn"></button>'); x.textContent = t; x.onclick = f; d.lastChild.append(x); }); b.append(d);
}
function conflict(other) {
  Store.paused = true; status('Paused: open in two tabs', true);
  const t = new Date(other.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  banner('tabs', `This post was changed in another tab at ${t}. Saving is paused here. Whichever version you do not pick is kept under Earlier copies.`, [
    ['Open the other version', () => pickSide(false)], ['Keep this version', () => pickSide(true)]]);
}
/* One transaction reads the newest stored version, keeps the side that was not picked, then switches. If that fails, nothing changes. */
async function pickSide(mine) {
  if (ses) finish(false); const rev = Date.now() + '-' + Math.random().toString(36).slice(2), rec = Store.record(); let theirs = null;
  try {
    await Store.run('readwrite', (s) => { s.get('current').onsuccess = (e) => { theirs = e.target.result; const keep = mine ? theirs : rec; if (keep) s.put({ ...keep, id: 'copy-' + rev, label: mine ? 'From another tab' : 'From this tab' }); if (mine) s.put({ ...rec, id: 'current', rev }); }; });
  } catch (e) { toast('This browser could not keep the other copy, so nothing was changed. Download this version first.', 'Download .zip', saveZip, true); return; }
  if (!mine && theirs) load(theirs); Store.rev = mine ? rev : theirs && theirs.rev; Store.paused = false; banner(); status('Saved in this browser'); if (mine && bus) bus.postMessage(rev); all();
}
function load(r) {
  for (const k of Object.keys(S)) if (k !== 'view' && r[k] !== undefined) S[k] = r[k]; S.auto = !!r.auto;
  undo = []; redo = []; ses = null; sel = 0;
}

/* ---- One text, one history ---- */
function read() { doc = C.parse(S.src); ok = C.sound(S.src, doc.blocks); }
let held = false;
function mark(group) { if (held) { held = false; redo = []; return; } const now = Date.now(); if (!group || now - lastEdit > 700 || !undo.length) { undo.push({ src: S.src, files: S.files }); if (undo.length > 300) undo.shift(); } lastEdit = group ? now : 0; redo = []; }
function set(next, group) { if (next === S.src) return; mark(group); S.src = next; follow(); Store.soon(); }
/* Until you type a path yourself, the folder is named after the title. */
function follow() { if (!S.auto || S.sent) return; const d = C.readPost(S.src); if (d) S.path = C.postPath(d.title); if (document.activeElement !== $('path')) $('path').value = S.path; }
function step(from, to) {
  if (ses) finish(false); if (!from.length) return;
  const typing = document.activeElement && document.activeElement.id === 'md', old = C.toLF(S.src), x = from.pop(); to.push({ src: S.src, files: S.files }); S.src = x.src; S.files = x.files; follow(); lastEdit = 0; Store.soon(); all();
  if (typing && $('md')) { const t = $('md'), v = t.value; let s = 0; while (s < Math.min(old.length, v.length) && old[old.length - 1 - s] === v[v.length - 1 - s]) s++; t.focus({ preventScroll: true }); t.setSelectionRange(v.length - s, v.length - s); }
  say(from === undo ? 'Undone' : 'Redone');
}
const doUndo = () => step(undo, redo), doRedo = () => step(redo, undo);

/* ---- Showing Markdown safely ---- */
const P = DOMPurify; let blocked = 0;
P.addHook('afterSanitizeAttributes', (n) => {
  const t = n.nodeName;
  for (const a of [...n.attributes]) if (/url\s*\(/i.test(a.value) && !/^\s*url\(\s*['"]?#/i.test(a.value)) n.removeAttribute(a.name);
  if (n.id) n.id = 'h-' + n.id;
  if (t === 'IMG') {
    const s = n.getAttribute('src') || '', f = fileFor(s); n.removeAttribute('loading');
    if (f) n.setAttribute('src', urlFor(f));
    else if (/^data:image\//i.test(s)) return;
    else if (/^https:\/\//i.test(s)) { if (!S.allow) { blocked++; n.removeAttribute('src'); n.setAttribute('class', 'hold'); n.setAttribute('title', s); } }
    else { n.removeAttribute('src'); n.setAttribute('class', 'gone'); n.setAttribute('title', s); }
  } else if (t === 'A' && n.hasAttribute('href')) {
    const h = n.getAttribute('href'), f = fileFor(h);
    if (f) { n.setAttribute('href', '#'); n.setAttribute('data-dl', f.name); }
    else if (/^https?:/i.test(h)) { n.setAttribute('target', '_blank'); n.setAttribute('rel', 'noopener noreferrer'); }
    else if (!/^(#|mailto:)/i.test(h)) n.setAttribute('data-gone', h);
  } else if (t === 'INPUT') { if (n.getAttribute('type') !== 'checkbox') n.remove(); else n.setAttribute('disabled', ''); }
});
const norm = (s) => { let x = s.replace(/^\.\//, ''); try { x = decodeURI(x); } catch (e) { /* keep as written */ } return x; };
const fileFor = (s) => S.files.find((f) => dirOf(f) === norm(s));
function urlFor(f) { if (!urls.has(f.blob)) urls.set(f.blob, URL.createObjectURL(f.blob)); return urls.get(f.blob); }
function clean(html) {
  const f = P.sanitize(html, { RETURN_DOM_FRAGMENT: true, ADD_ATTR: ['data-copy'], ALLOW_DATA_ATTR: false, FORBID_TAGS: ['style', 'form', 'video', 'audio', 'source', 'picture', 'image', 'use', 'feimage', 'textarea', 'select', 'dialog', 'map', 'area', 'link', 'math'], FORBID_ATTR: ['style', 'srcset', 'background', 'poster', 'autofocus', 'tabindex_', 'popover', 'form', 'usemap'] });
  f.querySelectorAll('img.hold,img.gone').forEach((i) => { const b = el('<span class="noimg"></span>'), hold = i.classList.contains('hold'); b.textContent = (hold ? 'Image from another site, not loaded: ' : 'Missing file: ') + i.title; i.replaceWith(b); });
  f.querySelectorAll('img').forEach((i) => i.addEventListener('error', () => { const b = el('<span class="noimg"></span>'); b.textContent = 'This image could not be shown here: ' + (i.alt || i.src.slice(0, 80)); i.replaceWith(b); }));
  return f;
}
view.addEventListener('click', (e) => {
  const c = e.target.closest('[data-copy]'); if (c) { e.stopPropagation(); copy(c.closest('.code').querySelector('pre').textContent, 'Code copied'); return; }
  const a = e.target.closest('a'); if (!a) return;
  if (S.view === 'blocks') { e.preventDefault(); return; }
  if (a.dataset.dl) { e.preventDefault(); const f = S.files.find((x) => x.name === a.dataset.dl); if (f) saveFile(f.name, f.blob); return; }
  if (a.dataset.gone) { e.preventDefault(); toast('This file is not attached: ' + a.dataset.gone); return; }
  const h = a.getAttribute('href') || ''; if (h[0] === '#') { e.preventDefault(); const t = [...view.querySelectorAll('[id]')].find((x) => x.id === 'h-' + decodeURIComponent(h.slice(1))); if (t) t.scrollIntoView({ block: 'start' }); }
}, true);

/* ---- Page frame ---- */
function all() {
  read(); fonts(); app.dataset.o = S.design; app.dataset.view = S.view; $('design').value = S.design; theme();
  if (document.activeElement !== $('path')) $('path').value = S.path; pathCheck();
  document.querySelectorAll('[data-v]').forEach((b) => { const on = b.dataset.v === S.view; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
  $('canvas').setAttribute('aria-labelledby', 't-' + S.view); tools(); draw(); side();
}
/* Only the other designs use web fonts, so Baseline contacts no one. */
function fonts() { if (S.design === 'baseline' || $('fonts')) return; const l = el('<link id="fonts" rel="stylesheet">'); l.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Sans:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap'; document.head.append(l); }
function theme() { const host = document.documentElement.dataset.theme, dark = matchMedia('(prefers-color-scheme: dark)').matches; app.dataset.theme = S.theme || host || (dark ? 'dark' : 'light'); }
function pathCheck() { const p = C.checkPath(S.path), e = $('patherr'); e.hidden = !p; e.textContent = p ? 'File path: ' + p : ''; $('path').setAttribute('aria-invalid', !!p); }
function go(v) { if (ses) finish(false); S.view = v; menuOff(); all(); }
function draw() {
  view.textContent = ''; blocked = 0;
  if (S.view === 'write') return write();
  if (S.view === 'preview') return preview();
  blocks();
}
function side() {
  const o = $('outline'); o.textContent = '';
  doc.blocks.forEach((b, i) => { if (b.type !== 'heading' || b.data.level > 3) return; const li = el(`<li class="l${b.data.level}"><button type="button"></button></li>`); li.firstChild.textContent = b.data.text.replace(/[*_`~]/g, ''); li.firstChild.onclick = () => jump(i); o.append(li); });
  if (!o.children.length) o.append(el('<li class="empty">Headings appear here.</li>'));
  const used = C.links(doc), u = $('files'); u.textContent = ''; $('fcount').textContent = S.files.length || '';
  S.files.forEach((f) => {
    const on = used.has(dirOf(f)), img = C.checkFile(f.name, 0).kind === 'image';
    const li = el(`<li><span class="th">${img ? '<img alt="">' : svg(I.file, 18)}</span><span class="fn"><b></b><small></small></span><span class="fa"><button type="button" class="ib" data-a="in"></button><button type="button" class="ib" data-a="rm"></button></span></li>`);
    if (img) li.querySelector('img').src = urlFor(f);
    li.querySelector('b').textContent = f.name; li.querySelector('b').title = dirOf(f); li.querySelector('small').textContent = size(f.size) + (on ? '' : ' \u00b7 Not used in post');
    const [a, r] = li.querySelectorAll('button'); a.innerHTML = svg(I.plus); a.setAttribute('aria-label', 'Insert ' + f.name); r.innerHTML = svg(I.trash); r.setAttribute('aria-label', 'Remove ' + f.name);
    a.onclick = () => insertFiles([f]); r.onclick = () => { mark(); S.files = S.files.filter((x) => x !== f); Store.soon(); if (ses) finish(false); all(); toast(f.name + ' removed.', 'Undo', doUndo); };
    if (!on) { const l = el('<label class="inc"><input type="checkbox"> Include anyway</label>'); l.firstChild.checked = !!f.keep; l.firstChild.onchange = () => { S.files = S.files.map((x) => x === f ? { ...f, keep: l.firstChild.checked } : x); Store.soon(); side(); }; li.append(l); }
    u.append(li);
  });
  if (!S.files.length) u.append(el('<li class="empty">Drop, paste or attach images and files.</li>'));
}
function jump(i) {
  if (S.view === 'write') { const t = $('md'), at = C.toLF(S.src.slice(0, doc.blocks[i].start)).length; t.focus(); t.setSelectionRange(at, at); const y = t.getBoundingClientRect().top + at / Math.max(1, t.value.length) * t.offsetHeight; scrollBy(0, y - innerHeight / 3); return; }
  if (ses) finish(false); const b = view.querySelector(`.blk[data-i="${i}"]`); if (b) { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); }
}

/* ---- Toolbar ---- */
const TOOLS = [['heading', 'Heading', '<b>H</b>'], ['bold', 'Bold', '<b>B</b>', 'B'], ['italic', 'Italic', '<i>I</i>', 'I'], ['strike', 'Strikethrough', '<s>S</s>'], ['code', 'Code', I.code, 'E'], ['link', 'Link', I.link, 'K'], ['quote', 'Quote', I.quote, 'Shift .'], ['bullets', 'Bulleted list', I.bullets, 'Shift 8'], ['numbers', 'Numbered list', I.numbers, 'Shift 7'], ['tasks', 'Task list', I.tasks], 0, ['attach', 'Attach files', I.clip], ['add', 'Add a block', I.plus], 0, ['undo', 'Undo', I.undo, 'Z'], ['redo', 'Redo', I.redo, MAC ? 'Shift Z' : 'Y']];
TOOLS.forEach((t) => { if (!t) return $('tools').append(el('<span class="gap"></span>')); const b = el(`<button type="button" class="ib" data-k="${t[0]}">${/^<[bis]>/.test(t[2]) ? t[2] : svg(t[2], 18)}</button>`); b.setAttribute('aria-label', t[1]); b.title = t[1] + (t[3] ? ' (' + MOD + t[3] + ')' : ''); $('tools').append(b); });
const field = () => { const a = document.activeElement; return a && a.matches && a.matches('textarea[data-md]') ? a : null; };
function tools() {
  const f = field(), bs = [...$('tools').querySelectorAll('button')];
  bs.forEach((b, i) => { const k = b.dataset.k, off = S.view === 'preview' || (k === 'undo' ? !undo.length : k === 'redo' ? !redo.length : ['attach', 'add'].includes(k) ? false : !f); b.setAttribute('aria-disabled', off); if (!b.matches(':focus')) b.tabIndex = i ? -1 : 0; });
}
$('tools').addEventListener('mousedown', (e) => e.preventDefault());
$('tools').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k;
  if (k === 'undo') return doUndo(); if (k === 'redo') return doRedo(); if (k === 'attach') return $('pick').click(); if (k === 'add') return addMenu(b, S.view === 'write' ? null : where());
  const f = field() || lastField; if (!f || !f.isConnected) { toast(S.view === 'blocks' ? 'Click a block to edit its text first.' : 'Click into the text first.'); return; }
  f.focus(); apply(f, C.format(f.value, f.selectionStart, f.selectionEnd, k));
});
$('tools').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const bs = [...e.currentTarget.querySelectorAll('button')], n = bs[(bs.indexOf(document.activeElement) + d + bs.length) % bs.length]; bs.forEach((b) => { b.tabIndex = b === n ? 0 : -1; }); n.focus(); e.preventDefault(); });
let lastField = null; document.addEventListener('focusin', () => { const f = field(); if (f) lastField = f; tools(); });

/* ---- Text boxes: Write view and block editors share these ---- */
function apply(t, r) { lastEdit = 0; t.value = r.text; t.setSelectionRange(r.s, r.e); t.dispatchEvent(new Event('input', { bubbles: true })); lastEdit = 0; }
function grow(t) { if (CSS.supports('field-sizing', 'content')) return; const y = scrollY; t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; scrollTo(scrollX, y); }
function textKeys(t) {
  let free = false;
  t.addEventListener('keydown', (e) => {
    const m = MAC ? e.metaKey : e.ctrlKey, f = (k) => { e.preventDefault(); apply(t, C.format(t.value, t.selectionStart, t.selectionEnd, k)); };
    if (m && !e.altKey) {
      if (e.shiftKey) { const k = { Digit7: 'numbers', Digit8: 'bullets', Period: 'quote' }[e.code]; if (k) return f(k); }
      else { const k = { b: 'bold', i: 'italic', e: 'code', k: 'link' }[e.key.toLowerCase()]; if (k) return f(k); }
    }
    if (e.key === 'Enter' && !m && !e.shiftKey && !e.isComposing && t.selectionStart === t.selectionEnd && t.dataset.md !== 'plain') { const r = C.continueList(t.value, t.selectionStart); if (r) { e.preventDefault(); apply(t, r); } }
    if (e.key === 'Escape' && !ses) { free = true; say('Press Tab to leave the text'); return; }
    if (e.key === 'Tab' && !free) {
      e.preventDefault(); const v = t.value, s = t.selectionStart, z = t.selectionEnd, a = v.lastIndexOf('\n', s - 1) + 1, part = v.slice(a, z);
      if (e.shiftKey) { const out = part.replace(/^ {1,2}/gm, ''), first = /^ {1,2}/.exec(part); apply(t, { text: v.slice(0, a) + out + v.slice(z), s: Math.max(a, s - (first ? first[0].length : 0)), e: a + out.length }); }
      else if (s === z) apply(t, { text: v.slice(0, s) + '  ' + v.slice(z), s: s + 2, e: s + 2 });
      else { const out = part.replace(/^/gm, '  '); apply(t, { text: v.slice(0, a) + out + v.slice(z), s: s + 2, e: a + out.length }); }
      return;
    }
    if (e.key !== 'Shift') free = false;
  });
  t.addEventListener('beforeinput', (e) => { if (e.inputType === 'historyUndo') { e.preventDefault(); doUndo(); } if (e.inputType === 'historyRedo') { e.preventDefault(); doRedo(); } });
  t.addEventListener('paste', (e) => {
    const fs = [...e.clipboardData.files]; if (fs.length) { e.preventDefault(); e.stopPropagation(); return attach(fs); }
    const x = e.clipboardData.getData('text/plain').trim(), a = t.selectionStart, z = t.selectionEnd;
    if (a !== z && /^https?:\/\/\S+$/.test(x) && !/^https?:\/\//.test(t.value.slice(a, z))) { e.preventDefault(); const r = '[' + t.value.slice(a, z) + '](' + x + ')'; apply(t, { text: t.value.slice(0, a) + r + t.value.slice(z), s: a + r.length, e: a + r.length }); }
  });
  t.addEventListener('input', () => grow(t));
}
let sideT; const sideSoon = () => { clearTimeout(sideT); sideT = setTimeout(() => { if (S.view === 'write') read(); if (!ses) side(); }, 250); };
function write() {
  const t = el('<textarea id="md" data-md="full" spellcheck="true" aria-label="Post in Markdown"></textarea>'); t.value = C.toLF(S.src); t.setAttribute('aria-describedby', 'md-tip'); view.append(t, el('<p class="mdtip" id="md-tip">Tab indents. To leave the text with the keyboard, press Esc, then Tab.</p>')); textKeys(t); grow(t);
  t.addEventListener('input', () => { set(C.applyLF(S.src, t.value), true); tools(); sideSoon(); });
}

/* ---- Preview: the design's own Post page ---- */
function preview() {
  const b = doc.blocks.filter((x) => x.type !== 'frontmatter'), root = el(`<div class="rl pv" data-o="${S.design}" data-theme="${app.dataset.theme}" data-page="post"><main><header class="hd"></header><article class="body"></article></main></div>`);
  let from = 0; const hd = root.querySelector('.hd'), body = root.querySelector('.body'), d = C.readPost(S.src);
  if (d) { hd.append(...head(d)); if (d.board || d.toolchain) { const u = el('<dl class="setup"></dl>'); [['Board', d.board], ['Toolchain', d.toolchain]].forEach(([k, v]) => { if (v) { const x = el('<div><dt></dt><dd></dd></div>'); x.firstChild.textContent = k; x.lastChild.textContent = v; u.append(x); } }); body.append(u); } }
  else if (b[0] && b[0].type === 'heading' && b[0].data.level === 1) {
    hd.append(clean(C.renderBlock(doc, b[0]))); from = b[0].tokens.length;
    if (b[1] && b[1].type === 'paragraph') { const p = clean(C.renderBlock(doc, b[1])); p.firstElementChild.className = 'lede'; hd.append(p); from += b[1].tokens.length; }
  }
  body.append(clean(C.renderAll({ ...doc, tokens: doc.tokens.slice(from) })));
  if (!b.length) body.append(el('<p class="empty">Nothing to preview yet.</p>'));
  if (blocked) { const n = blocked, x = el(`<div class="ban"><p>${n} image${n > 1 ? 's' : ''} from other sites ${n > 1 ? 'are' : 'is'} not loaded, because loading tells those sites you are here.</p><div class="row2"><button type="button" class="btn">Load images</button></div></div>`); x.querySelector('button').onclick = () => { S.allow = true; draw(); }; view.append(x); }
  view.append(root);
}

/* The title, summary and date as the site prints them. */
const longDate = (s) => { const t = new Date(s + 'T00:00'); return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(t) ? t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
function head(d) {
  const h = el('<h1></h1>'), out = [h]; h.textContent = d.title || 'Untitled post';
  if (d.summary) { const p = el('<p class="lede"></p>'); p.textContent = d.summary; out.push(p); }
  const m = el('<div class="meta"></div>'); m.textContent = [longDate(d.date) || 'No date', d.series[0] && (d.part ? 'Part ' + d.part + ' \u00b7 ' : '') + d.series[0], d.topics.join(', '), d.draft && 'Draft'].filter(Boolean).join(' \u00b7 '); out.push(m); return out;
}

/* ---- Blocks ---- */
function blocks() {
  if (!ok) { view.append(el('<div class="ban"><p>Blocks cannot read this file safely, so it is turned off to protect your text. Write and Preview still work.</p></div>')); return; }
  const list = el(`<div class="rl bl" data-o="${S.design}" data-theme="${app.dataset.theme}" data-page="post" data-focus="true"></div>`);
  list.append(el('<p class="touch">Tap a block to edit, move or delete it.</p>')); 
  if (C.isPost(S.path) && !C.readPost(S.src)) { const x = el('<div class="ban"><p>This post has no title and date for the site yet.</p><div class="row2"><button type="button" class="btn">Add post details</button></div></div>'); x.querySelector('button').onclick = () => { set(C.addPost(S.src, today())); all(); edit(0, true); }; list.append(x); }
  doc.blocks.forEach((b, i) => list.append(one(b, i)));
  const add = el(`<button type="button" class="addend">${svg(I.plus)} Add a block</button>`); add.onclick = () => addMenu(add, doc.blocks.length); list.append(add); view.append(list);
}
function one(b, i) {
  const n = doc.blocks.length, name = b.type === 'raw' ? b.data.label : b.type === 'alert' ? C.ALERTS[b.data.kind] : NAMES[b.type], fixed = b.type === 'frontmatter';
  const e = el(`<div class="blk t-${b.type}" data-i="${i}" tabindex="${i === Math.min(sel, n - 1) ? 0 : -1}" role="group"><div class="gut"><button type="button" class="ib grip" tabindex="-1">${svg(I.grip)}</button><button type="button" class="ib" data-a="add" tabindex="-1">${svg(I.plus)}</button></div><div class="con body"></div><div class="act"><button type="button" class="ib" data-a="up">${svg(I.up)}</button><button type="button" class="ib" data-a="down">${svg(I.down)}</button><button type="button" class="ib" data-a="dup">${svg(I.copy)}</button><button type="button" class="ib" data-a="del">${svg(I.trash)}</button></div></div>`);
  e.setAttribute('aria-label', `${name}, ${i + 1} of ${n}. Press Enter to edit.`);
  const lab = { up: 'Move up', down: 'Move down', dup: 'Duplicate', del: 'Delete', add: 'Add a block below' }; e.querySelectorAll('[data-a]').forEach((x) => { x.setAttribute('aria-label', lab[x.dataset.a] + ': ' + name); x.title = lab[x.dataset.a]; });
  const g = e.querySelector('.grip'); g.setAttribute('aria-label', 'Drag to move ' + name); g.title = 'Drag to move'; if (fixed) g.hidden = true;
  const html = C.renderBlock(doc, b), con = e.querySelector('.con');
  const post = fixed && C.readPost(S.src);
  if (post) { const x = el('<div class="hd pd"></div>'); x.append(...head(post)); con.append(x); }
  else if (html === null || (b.type === 'raw' && !clean(html).textContent.trim())) { const r = el('<div class="rawb"><span></span><pre class="plain"></pre></div>'); r.firstChild.textContent = name + ', kept as is'; r.lastChild.textContent = S.src.slice(b.start, b.end); con.append(r); }
  else con.append(clean(html));
  con.querySelectorAll('a,button,summary,[tabindex]').forEach((x) => { if (!x.matches('[data-copy]')) x.tabIndex = -1; });
  return e;
}
const at = (i) => view.querySelector(`.blk[data-i="${i}"]`);
const where = () => { const a = document.activeElement && document.activeElement.closest('.blk'); return a ? +a.dataset.i + 1 : doc.blocks.length; };
function pickBlock(i, focus = true) { view.querySelectorAll('.blk').forEach((b) => { b.tabIndex = +b.dataset.i === i ? 0 : -1; }); sel = i; const b = at(i); if (b && focus) b.focus(); return b; }
function refresh(i) { all(); if (i >= 0) pickBlock(Math.min(i, doc.blocks.length - 1)); }
/* Finish any edit first, then find the same block again by its place in the file. */
let slot = 0;
function settle(i) {
  if (!ses) { slot = i; return i; }
  const b = doc.blocks[i], own = b.start === ses.start, s = b.start > ses.start ? b.start + ses.end - ses.end0 : b.start; finish(false);
  const k = doc.blocks.findIndex((x) => x.start === s); slot = k >= 0 ? k : Math.max(0, doc.blocks.filter((x) => x.start < s).length - (own ? 0 : 1)); return k;
}
/* Where a new block goes after block i, even if block i was just emptied or joined to its neighbour. */
const below = (i) => { const k = settle(i); return k >= 0 ? k + 1 : slot; };
function act(a, i) {
  i = settle(i); if (i < 0) { refresh(Math.min(slot, doc.blocks.length - 1)); toast(a === 'del' ? 'That block was already empty or joined to the one before it. Nothing else was deleted.' : 'That block is no longer separate, so nothing was moved.'); return; }
  const B = doc.blocks, b = B[i]; if (!b) return;
  if (a === 'up' || a === 'down') {
    const j = i + (a === 'up' ? -1 : 1); if (!B[j] || B[j].type === 'frontmatter' || b.type === 'frontmatter') return say('Cannot move further');
    return shift(i, j);
  }
  if (a === 'dup') { const n = B.length; set(C.insertBlock(S.src, B, i + 1, S.src.slice(b.start, b.end))); refresh(i + 1); say('Duplicated'); joined(n + 1); }
  if (a === 'del') { const n = B.length; set(C.removeBlock(S.src, B, i)); refresh(Math.min(i, n - 2)); if (n === 1) view.querySelector('.addend').focus(); toast('Block deleted.' + (doc.blocks.length < n - 1 ? ' Its neighbours are now one block.' : ''), 'Undo', doUndo); }
}
function joined(n) { if (doc.blocks.length < n) toast('This joined with the block next to it.', 'Undo', doUndo); }
function shift(i, j) { const n = doc.blocks.length; set(C.moveBlock(S.src, doc.blocks, i, j)); refresh(j); say(`Moved to ${j + 1} of ${n}`); joined(n); }
view.addEventListener('click', (e) => {
  if (S.view !== 'blocks') return; const b = e.target.closest('.blk'); if (!b || e.target.closest('.edit')) return;
  const a = e.target.closest('[data-a]'), i = +b.dataset.i;
  if (a) { if (a.dataset.a === 'add') { const k = below(i), x = at(k - 1); addMenu(x ? x.querySelector('[data-a=add]') : view.querySelector('.addend'), k); } else act(a.dataset.a, i); return; }
  if (e.target.closest('.grip')) return pickBlock(i);
  if (!getSelection().isCollapsed) return; edit(i);
});
view.addEventListener('keydown', (e) => {
  const b = e.target; if (!b.classList || !b.classList.contains('blk')) return; const i = +b.dataset.i;
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); return act(e.key === 'ArrowUp' ? 'up' : 'down', i); }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const j = i + (e.key === 'ArrowDown' ? 1 : -1); if (at(j)) pickBlock(j); }
  if (e.key === 'Enter') { e.preventDefault(); edit(i); }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); act('del', i); }
  if (e.key === '/') { e.preventDefault(); addMenu(b, i + 1); }
});
/* Dragging works the same for mouse, pen and touch. */
view.addEventListener('pointerdown', (e) => {
  const g = e.target.closest('.grip'); if (!g || e.button) return; e.preventDefault();
  const i = settle(+g.closest('.blk').dataset.i); if (i < 0) return; const me = at(i), grip = me.querySelector('.grip'), all_ = [...view.querySelectorAll('.blk')], line = el('<div class="dropline"></div>'); let to = i, moved = false;
  const y0 = e.clientY; try { grip.setPointerCapture(e.pointerId); } catch (x) { /* the document listeners still follow the pointer */ }
  const move = (v) => {
    if (!moved && Math.abs(v.clientY - y0) < 4) return; if (!moved) { moved = true; me.classList.add('drag'); me.parentNode.append(line); }
    if (v.clientY < 90) scrollBy(0, -14); if (v.clientY > innerHeight - 60) scrollBy(0, 14);
    let k = all_.length; for (const x of all_) { const r = x.getBoundingClientRect(); if (v.clientY < r.top + r.height / 2) { k = +x.dataset.i; break; } }
    if (doc.blocks[0].type === 'frontmatter') k = Math.max(1, k); to = k > i ? k - 1 : k;
    const p = me.parentNode.getBoundingClientRect(), r = (all_[k] || all_[all_.length - 1]).getBoundingClientRect(); line.style.top = (all_[k] ? r.top : r.bottom) - p.top - 1 + 'px';
  };
  const end = (go_) => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); removeEventListener('keydown', key, true); line.remove(); me.classList.remove('drag'); if (go_ && moved && to !== i) shift(i, to); else pickBlock(i); };
  const up = () => end(true), stop = () => end(false), key = (k) => { if (k.key === 'Escape') { k.stopPropagation(); end(false); } };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', stop); addEventListener('keydown', key, true);
});

/* ---- Editing one block: only its range in the file changes ---- */
function edit(i, fresh) {
  i = settle(i); if (i < 0) return; const b = doc.blocks[i], box = pickBlock(i, false); if (!box) return; if (b.type === 'divider') return box.focus();
  ses = { i, start: b.start, end: b.end, end0: b.end, box, fresh };
  const f = el('<div class="edit"></div>'); box.querySelector('.con').replaceChildren(f); box.classList.add('on'); form(f, b);
  f.append(el(`<p class="tip">${b.type === 'register' ? 'One line per field: bits, name, access, description. ' : ''}Press Esc or click outside when done.</p>`));
  const x = f.querySelector('[data-first]') || f.querySelector('textarea,input,select'); x.focus({ preventScroll: true }); if (fresh && x.select) x.select(); else if (x.setSelectionRange && x.type !== 'select-one') x.setSelectionRange(x.value.length, x.value.length);
  box.scrollIntoView({ block: 'nearest' }); tools();
}
function put(text) { const t = C.toLF(text).replace(/\n/g, C.eol(S.src)); set(S.src.slice(0, ses.start) + t + S.src.slice(ses.end), true); ses.end = ses.start + t.length; tools(); }
function finish(focus = true) {
  if (!ses) return; const s = ses; ses = null;
  if (!S.src.slice(s.start, s.end).trim()) { read(); }
  read(); let k = doc.blocks.findIndex((x) => x.end > s.start); if (k < 0) k = doc.blocks.length - 1; sel = Math.max(0, k);
  if (S.view === 'blocks') { draw(); side(); tools(); if (focus) { if (at(sel)) at(sel).focus(); else { const a = view.querySelector('.addend'); if (a) a.focus(); } } }
}
let to = null;
document.addEventListener('pointerdown', (e) => {
  if (!menu.hidden && !menu.contains(e.target) && !e.target.closest('#more')) menuOff();
  if (!ses || ses.box.contains(e.target) || e.target.closest('.et,.menu2,dialog,.toast,.side,.eh')) return;
  const b = e.target.closest('.blk'); if (b && e.target.closest('button')) return;
  const i = b ? settle(+b.dataset.i) : (finish(false), -1); to = i;
}, true);
document.addEventListener('pointerup', () => { if (to !== null) { const i = to; to = null; if (i >= 0) setTimeout(() => edit(i), 0); } });
view.addEventListener('focusout', (e) => { const r = e.relatedTarget; if (ses && r && !ses.box.contains(r) && !r.closest('.et,.menu2,dialog,.toast,.side')) setTimeout(() => { if (!ses) return; const i = r.closest('.blk') ? +r.closest('.blk').dataset.i : -1; if (i >= 0) { const k = settle(i); if (k >= 0) pickBlock(k); } else { finish(false); if (r.isConnected) r.focus(); } }, 0); });
view.addEventListener('keydown', (e) => { if (ses && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); finish(); } });

function form(f, b) {
  const d = JSON.parse(JSON.stringify(b.data)), T = b.type;
  const inp = (label, val, on, cls = '') => { const l = el(`<label class="fld ${cls}"><span></span><input type="text" autocomplete="off"></label>`); l.firstChild.textContent = label; l.lastChild.value = val; l.lastChild.oninput = () => on(l.lastChild.value); return l; };
  const pick = (label, opts, val, on) => { const l = el('<label class="fld"><span></span><select></select></label>'); l.firstChild.textContent = label; opts.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; l.lastChild.append(o); }); l.lastChild.value = val; l.lastChild.onchange = () => on(l.lastChild.value); return l; };
  const area = (label, val, on, md) => { const t = el(`<textarea data-first rows="2"></textarea>`); t.setAttribute('aria-label', label); if (md) t.dataset.md = md; else t.spellcheck = false; t.value = val; t.oninput = () => on(t.value); textKeys(t); f.append(t); grow(t); return t; };
  const row = (...x) => { const r = el('<div class="row2"></div>'); r.append(...x); f.append(r); return r; };
  const save = () => put(C.serialize(T, d));
  if (T === 'frontmatter' && C.readPost(S.src)) {
    const p = C.readPost(S.src), on = (k, list) => (v) => { set(C.setPost(S.src, k, list ? v.split(',').map((x) => x.trim()).filter(Boolean) : v), true); ses.end = C.postEnd(S.src); tools(); };
    const fld = (k, label, cls, list) => { const x = inp(label, list ? p[k].join(', ') : p[k], on(k, list), cls), i = x.lastChild; i.id = 'pd-' + k; if (p.odd.includes(k)) { i.disabled = true; i.placeholder = 'Edit this one in Write'; } return x; };
    const t = fld('title', 'Title', 'wide'), date = fld('date', 'Date'); t.lastChild.dataset.first = ''; date.lastChild.type = 'date'; date.lastChild.value = p.date;
    row(t); row(fld('summary', 'Summary: one or two sentences, shown in the post list', 'wide')); row(date, fld('topics', 'Topic', '', true), fld('tags', 'Tags, with commas between', 'wide', true));
    const dr = el('<label class="ck"><input type="checkbox" id="pd-draft"> Draft: keep it off the site</label>'); dr.firstChild.checked = p.draft; dr.firstChild.onchange = () => on('draft')(dr.firstChild.checked); f.append(dr);
    const m = el('<details class="msgp"><summary>Series, test setup and code link</summary></details>'); m.open = !!(p.series.length || p.part || p.board || p.toolchain || p.code || p.lastmod); f.append(m); const keep = f.append.bind(f); f.append = (...x) => m.append(...x);
    row(fld('series', 'Series name', 'wide', true), fld('part', 'Part number')); row(fld('board', 'Board', 'wide'), fld('toolchain', 'Toolchain and flags', 'wide')); const up = fld('lastmod', 'Updated: only when the facts change'); up.lastChild.type = 'date'; up.lastChild.value = p.lastmod; row(fld('code', 'Link to the code on GitHub', 'wide'), up); f.append = keep; return;
  }
  if (T === 'heading') { row(pick('Level', [1, 2, 3, 4, 5, 6].map((n) => [n, 'Heading ' + n]), d.level, (v) => { d.level = +v; save(); }), inp('Text', d.text, (v) => { d.text = v; if (v.trim()) save(); }, 'wide')); const x = f.querySelector('input'); x.dataset.first = ''; x.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const i = ses.i; finish(); insertAt(i + 1, 'Write here'); } }; return; }
  if (T === 'alert') { row(pick('Type', Object.entries(C.ALERTS), d.kind, (v) => { d.kind = v; save(); })); area('Callout text', d.text, (v) => { d.text = v; save(); }, 'full'); return; }
  if (T === 'code') { row(inp('Language', d.lang, (v) => { d.lang = v.replace(/[\s`]/g, ''); save(); }), inp('File name', d.file, (v) => { d.file = v; save(); }, 'wide')); area('Code', d.code, (v) => { d.code = v; save(); }).classList.add('mono'); return; }
  if (T === 'register') { const live = el('<div class="live"></div>'), show = () => live.replaceChildren(clean(C.renderAll(C.parse(C.serialize(T, d))))); area('Register fields', d.code, (v) => { d.code = v; save(); show(); }).classList.add('mono'); f.append(live); show(); return; }
  if (T === 'image' || T === 'file') {
    const img = T === 'image', fs = S.files.filter((x) => (C.checkFile(x.name, 0).kind === 'image') === img).map((x) => [dirOf(x), x.name]); if (!fs.some((x) => x[0] === d.src)) fs.unshift([d.src, d.src || 'Choose a file']);
    row(pick('File', fs, d.src, (v) => { d.src = v; save(); }), (() => { const x = el('<button type="button" class="btn">Attach new</button>'); x.onclick = () => { replaceImg = (n) => { const k = ses ? ses.i : null; if (k === null) return; d.src = dirOf(n); save(); const s = ses.i; finish(false); edit(s); }; $('pick').click(); }; return x; })());
    if (img) { const a = inp('Alt text: what the image shows', d.alt, (v) => { d.alt = v; save(); }, 'wide'); a.lastChild.dataset.first = ''; a.lastChild.placeholder = 'Leave empty only if it is decoration'; row(a); row(inp('Caption (optional)', d.title, (v) => { d.title = v; save(); }, 'wide')); }
    else { const a = inp('Link text', d.text, (v) => { d.text = v; save(); }, 'wide'); a.lastChild.dataset.first = ''; row(a); }
    return;
  }
  if (T === 'table') return tableForm(f, d, save);
  area(NAMES[T] + ' in Markdown', C.toLF(S.src.slice(b.start, b.end)), (v) => { put(v); if (v === '/') { put('Write here'); const i = ses.i; finish(false); addMenu(at(i), i + 1, i); } }, T === 'raw' || T === 'frontmatter' || T === 'details' ? 'plain' : 'full').classList.toggle('mono', ['raw', 'frontmatter', 'details'].includes(T));
}
function tableForm(f, d, save) {
  const w = el('<div class="tg"></div>'); f.append(w);
  const draw_ = (r0, c0) => {
    const n = d.rows[0].length; w.innerHTML = '<table><tbody></tbody></table>'; const tb = w.querySelector('tbody'), top = document.createElement('tr');
    for (let c = 0; c < n; c++) { const td = document.createElement('td'), s = el('<select><option value="">Default</option><option value="left">Left</option><option value="center">Centre</option><option value="right">Right</option></select>'); s.setAttribute('aria-label', 'Align column ' + (c + 1)); s.value = d.align[c] || ''; s.onchange = () => { d.align[c] = s.value; save(); }; td.append(s); if (n > 1) { const x = el(`<button type="button" class="ib">${svg(I.trash)}</button>`); x.setAttribute('aria-label', 'Delete column ' + (c + 1)); x.onclick = () => { d.rows.forEach((r) => r.splice(c, 1)); d.align.splice(c, 1); save(); draw_(0, 0); }; td.append(x); } top.append(td); }
    tb.append(top);
    d.rows.forEach((r, ri) => {
      const tr = document.createElement('tr'); for (let c = 0; c < n; c++) { const td = document.createElement('td'), x = document.createElement('input'); x.value = r[c] || ''; x.setAttribute('aria-label', (ri ? 'Row ' + ri : 'Header') + ', column ' + (c + 1)); if (!ri) x.className = 'th'; x.oninput = () => { r[c] = x.value; save(); }; td.append(x); tr.append(td); }
      const z = document.createElement('td'); if (ri && d.rows.length > 2) { const x = el(`<button type="button" class="ib">${svg(I.trash)}</button>`); x.setAttribute('aria-label', 'Delete row ' + ri); x.onclick = () => { d.rows.splice(ri, 1); save(); draw_(Math.max(0, ri - 1), 0); }; z.append(x); } tr.append(z); tb.append(tr);
    });
    if (r0 !== undefined) { const x = tb.rows[r0 + 1] && tb.rows[r0 + 1].cells[c0].querySelector('input'); if (x) x.focus(); }
  };
  draw_(); w.querySelector('input').dataset.first = '';
  const a = el('<button type="button" class="btn">Add row</button>'), b = el('<button type="button" class="btn">Add column</button>'), r = el('<div class="row2"></div>');
  a.onclick = () => { d.rows.push(d.rows[0].map(() => '')); save(); draw_(d.rows.length - 1, 0); }; b.onclick = () => { d.rows.forEach((x) => x.push('')); d.align.push(''); save(); draw_(0, d.rows[0].length - 1); }; r.append(a, b); f.append(r);
}

/* ---- Adding blocks ---- */
const NEW = [['Paragraph', 'Write here', 'text'], ['Heading', '## New heading', 'title section'], ['Bulleted list', '- First\n- Second', 'ul'], ['Numbered list', '1. First\n2. Second', 'ol'], ['Task list', '- [ ] To do', 'todo checkbox'], ['Code', '```c {file="main.c"}\nint main(void)\n{\n    return 0;\n}\n```', 'snippet c'], ['Register diagram', '```register\nname: GPIOA_MODER\nmark: 11, 10\n31:12 MODER[31:12] rw Pins 15 to 6\n11:10 MODE5[1:0] rw 01 sets PA5 as output\n9:0 MODER[9:0] rw Pins 4 to 0\n```', 'bits field datasheet'], ['Table', '| Version | Flash | RAM |\n| --- | ---: | ---: |\n| First | [bytes] | [bytes] |', 'results'], ['Image', null, 'picture photo'], ['File', null, 'attachment download'], ['Note', '> [!NOTE]\n> Worth knowing.', 'callout alert'], ['Tip', '> [!TIP]\n> A shortcut.', 'callout alert'], ['Important', '> [!IMPORTANT]\n> Do not skip this.', 'callout alert'], ['Warning', '> [!WARNING]\n> What can go wrong.', 'callout alert'], ['Caution', '> [!CAUTION]\n> What can break.', 'callout alert'], ['Quote', '> Quoted text', 'blockquote'], ['Collapsible section', '<details>\n<summary>Show more</summary>\n\nHidden text.\n\n</details>', 'details toggle'], ['Divider', '---', 'rule line hr']];
let pendingAt = null, replaceImg = null;
function insertAt(i, text, swap) {
  if (S.view === 'write') { const t = $('md') || lastField; return textInsert(t, text); }
  let s = S.src, B = doc.blocks; if (swap !== undefined) { s = C.replaceBlock(s, B[swap], text); set(s); read(); draw(); side(); return edit(swap, true); }
  const n = B.length, k = B[0] && B[0].type === 'frontmatter' && !i ? 1 : i; set(C.insertBlock(s, B, k, text)); S.view = 'blocks'; all(); joined(n + 1); edit(Math.min(k, doc.blocks.length - 1), true);
}
function textInsert(t, text) { const v = t.value, a = t.selectionStart, z = t.selectionEnd, pre = v.slice(0, a), post = v.slice(z), x = (pre && !pre.endsWith('\n\n') ? (pre.endsWith('\n') ? '\n' : '\n\n') : '') + text + (post.startsWith('\n\n') ? '' : post.startsWith('\n') ? '\n' : '\n\n'); t.focus(); apply(t, { text: pre + x + post, s: a + x.length, e: a + x.length }); }
function menuOff() { if (menu.hidden) return; menu.hidden = true; $('more').setAttribute('aria-expanded', 'false'); }
function place(by) { menu.hidden = false; const r = by.getBoundingClientRect(), a = app.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight; menu.style.left = Math.max(8, Math.min(r.left - a.left, a.width - w - 8)) + 'px'; const below = r.bottom + h + 8 < innerHeight || r.top < h; menu.style.top = (below ? Math.min(r.bottom, innerHeight - 80) + 6 : r.top - h - 6) - a.top + 'px'; }
function addMenu(by, i, swap) {
  if (ses) { i = below(ses.i); by = at(i - 1) || by; if (!by.isConnected) by = $('tools'); }
  menu.innerHTML = '<input type="text" id="find" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="opts" aria-label="Find a block" placeholder="Find a block"><ul role="listbox" id="opts" aria-label="Blocks"></ul>'; const q = menu.firstChild, u = menu.lastChild; let hits = [], s = 0;
  const choose = (x) => { menuOff(); if (x[1] !== null) return insertAt(i, x[1], swap); if (swap !== undefined) { set(C.removeBlock(S.src, doc.blocks, swap)); read(); i = swap; } pendingAt = i; $('pick').click(); };
  const show = () => { const t = q.value.trim().toLowerCase().replace(/^\//, ''); hits = NEW.filter((x) => (x[0] + ' ' + x[2]).toLowerCase().includes(t)); s = Math.min(s, Math.max(0, hits.length - 1)); u.textContent = ''; hits.forEach((x, k) => { const li = el(`<li role="option" id="o${k}" aria-selected="${k === s}"></li>`); li.textContent = x[0]; li.onpointermove = () => { if (s !== k) { s = k; paint(); } }; li.onclick = () => choose(x); u.append(li); }); if (!hits.length) u.append(el('<li class="empty">No block with that name.</li>')); paint(); };
  const paint = () => { [...u.children].forEach((l, k) => l.setAttribute('aria-selected', k === s)); if (hits.length) { q.setAttribute('aria-activedescendant', 'o' + s); const l = u.children[s]; if (l.offsetTop < u.scrollTop) u.scrollTop = l.offsetTop; else if (l.offsetTop + l.offsetHeight > u.scrollTop + u.clientHeight) u.scrollTop = l.offsetTop + l.offsetHeight - u.clientHeight; } };
  q.oninput = () => { s = 0; show(); }; q.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && hits.length) { e.preventDefault(); s = (s + d + hits.length) % hits.length; paint(); } if (e.key === 'Enter' && hits[s]) { e.preventDefault(); choose(hits[s]); } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); menuOff(); if (S.view === 'blocks' && at(sel)) pickBlock(sel); else if (by.focus) by.focus(); } if (e.key === 'Tab') { e.preventDefault(); menuOff(); if (S.view === 'blocks' && at(sel)) pickBlock(sel); else $('tools').querySelector('[data-k=add]').focus(); } };
  show(); place(by); q.focus({ preventScroll: true });
}

/* ---- Attachments ---- */
$('attach').onclick = () => $('pick').click();
$('pick').onchange = (e) => { const f = [...e.target.files]; e.target.value = ''; if (f.length) attach(f); }; $('pick').oncancel = () => { pendingAt = null; replaceImg = null; };
function attach(list) {
  const good = [], bad = [];
  for (const f of list) {
    const c = C.checkFile(f.name || 'pasted.png', f.size); if (c.error) { bad.push(c.error); continue; } if (!f.size) { bad.push(f.name + ' is empty.'); continue; }
    good.push({ name: C.safeName(f.name || 'pasted.png', [...S.files, ...good].map((x) => x.name)), size: f.size, type: f.type, blob: f.slice(0, f.size, f.type) });
  }
  if (good.length) {
    mark(); S.files = [...S.files, ...good]; Store.soon();
    if (replaceImg) { const r = replaceImg; replaceImg = null; r(good[0]); side(); } else { held = true; insertFiles(good); held = false; }
    say(good.length + ' file' + (good.length > 1 ? 's' : '') + ' added');
  }
  replaceImg = null; if (bad.length) toast((good.length ? 'Some files were not added. ' : 'Not added. ') + bad.join(' '), null, null, true);
}
function insertFiles(fs) {
  const text = fs.map((f) => { const p = dirOf(f); return C.checkFile(f.name, 0).kind === 'image' && !/\.(mp4|mov|webm)$/i.test(f.name) ? C.serialize('image', { src: p, alt: '', title: '' }) : C.serialize('file', { src: p, text: f.name }); }).join('\n\n');
  if (S.view === 'write') { const t = $('md'); textInsert(t, text); read(); return side(); }
  let i = pendingAt; pendingAt = null; if (i === null) i = S.view === 'preview' ? doc.blocks.length : ses ? below(ses.i) : where(); if (S.view === 'preview') { S.view = 'blocks'; read(); }
  insertAt(i, text);
}
let deep = 0; const hasFiles = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
addEventListener('dragenter', (e) => { if (hasFiles(e)) { deep++; app.classList.add('over'); } }); addEventListener('dragleave', (e) => { if (hasFiles(e) && --deep <= 0) { deep = 0; app.classList.remove('over'); } });
addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
addEventListener('drop', (e) => { if (!hasFiles(e)) return; e.preventDefault(); deep = 0; app.classList.remove('over'); const b = e.target.closest && e.target.closest('.blk'); if (b && S.view === 'blocks' && !ses) pendingAt = +b.dataset.i + 1; attach([...e.dataTransfer.files]); });
addEventListener('paste', (e) => { const f = [...(e.clipboardData ? e.clipboardData.files : [])]; if (f.length && !dlg.open) { e.preventDefault(); attach(f); } });

/* ---- Getting files out ---- */
async function saveFile(name, data) {
  const blob = data instanceof Blob ? data : new Blob([data]);
  if (window.claude && claude.use) {
    if (Down === null) { toast('Downloads are still starting. Try again in a moment.'); return false; }
    if (Down) { try { await Down.save({ filename: name, data: blob }); toast('Downloaded ' + name); return true; } catch (e) { const c = e && e.code; if (c === 'declined') return false; toast(c === 'rejected_extension' ? 'This page cannot download .' + C.ext(name) + ' files alone. It is in the .zip.' : c === 'rate_limited' ? 'Another download is open. Finish that one first.' : 'The download did not start. Use Copy Markdown instead.', null, null, true); return false; } }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true;
}
const parts = () => { const i = S.path.lastIndexOf('/'); return { dir: S.path.slice(0, i + 1), name: S.path.slice(i + 1) || 'post.md' }; };
const sending = () => { const u = C.links(C.parse(S.src)); return S.files.filter((f) => f.keep || u.has(dirOf(f))); };
async function saveZip() {
  const p = parts(), list = [{ name: S.path, data: new TextEncoder().encode(S.src) }];
  for (const f of sending()) list.push({ name: p.dir + dirOf(f), data: new Uint8Array(await f.blob.arrayBuffer()) });
  return saveFile(slugName() + '.zip', new Blob([C.zip(list, new Date())], { type: 'application/zip' }));
}
const title = () => { const d = C.readPost(S.src); if (d && d.title) return d.title; const h = C.parse(S.src).blocks.find((b) => b.type === 'heading'); return h ? h.data.text.replace(/[*_`~]/g, '') : ''; };
const slugName = () => C.slug(title()).slice(0, 60) || 'post';
async function copy(text, done) { try { await navigator.clipboard.writeText(text); toast(done); return true; } catch (e) { const t = el('<textarea class="sr"></textarea>'); t.value = text; (dlg.open ? dlg : app).append(t); t.select(); let y = false; try { y = document.execCommand('copy'); } catch (x) { /* reported below */ } t.remove(); toast(y ? done : 'Copying was blocked by the browser. Select the text and copy it.'); return y; } }

/* ---- Dialogs ---- */
function dialog(name, wide) { menuOff(); if (ses) finish(false); dlg.className = 'dlg ed-dlg' + (wide ? ' wide' : ''); app.append($('toast'), $('say')); dlg.innerHTML = '<div class="dh"><h2 id="dlg-t"></h2><button type="button" class="btn" data-x>Close</button></div><div class="db"></div>'; dlg.querySelector('h2').textContent = name; dlg.querySelector('[data-x]').onclick = () => dlg.close(); dlg.append($('toast'), $('say')); if (!dlg.open) dlg.showModal(); return dlg.querySelector('.db'); }
dlg.addEventListener('close', () => app.append($('toast'), $('say')));
function changes() {
  const b = dialog('Changes', true), d = C.diffLines(S.base, S.src), add = d.filter((x) => x.t === '+').length, del = d.filter((x) => x.t === '-').length;
  const p = el('<p class="lead"></p>'); p.textContent = add || del ? `${add} line${add === 1 ? '' : 's'} added, ${del} removed, compared with the copy you ${S.sent ? 'marked as committed' : 'started from'}.` : `No changes from the copy you ${S.sent ? 'marked as committed' : 'started from'}.`; b.append(p); if (!add && !del) return;
  const t = el('<div class="diff" tabindex="0" role="region" aria-label="Changed lines"></div>'); let skip = 0;
  d.forEach((x, i) => { const near = d.slice(Math.max(0, i - 3), i + 4).some((y) => y.t !== ' '); if (!near) { skip++; return; } if (skip) { t.append(el(`<div class="sk">${skip} unchanged line${skip > 1 ? 's' : ''}</div>`)); skip = 0; } const r = el(`<div class="${x.t === '+' ? 'ad' : x.t === '-' ? 'de' : ''}"><i>${x.t === ' ' ? '' : x.t}</i><span></span></div>`); r.lastChild.textContent = x.x || ' '; t.append(r); });
  if (skip) t.append(el(`<div class="sk">${skip} unchanged line${skip > 1 ? 's' : ''}</div>`)); b.append(t);
}
function issues() {
  const out = [], D = C.parse(S.src), pe = C.checkPath(S.path), have = new Set(S.files.map(dirOf)); if (pe) out.push(['stop', 'File path: ' + pe + '.']); if (!S.src.trim()) out.push(['stop', 'The post is empty.']);
  const post = C.isPost(S.path), d = C.readPost(S.src), must = post ? 'stop' : 'note', h1 = D.blocks.some((b) => b.type === 'heading' && b.data.level === 1);
  if (post && !d) out.push(['stop', 'The post has no details. Use "Add post details" at the top of the Blocks view.']);
  if (post && d) { if (!d.title.trim() && !d.odd.includes('title')) out.push(['stop', 'Add a title in the post details.']); if (!longDate(d.date) && !d.odd.includes('date')) out.push(['stop', 'Add a date in the post details.']); if (!d.summary && !d.odd.includes('summary')) out.push(['note', 'There is no summary. It shows under the title in the post list and in search engines.']); if (longDate(d.lastmod) && longDate(d.date) && d.lastmod < d.date) out.push(['stop', 'The Updated date is before the post\u2019s date.']); [['date', 'date'], ['lastmod', 'Updated date']].forEach(([k, t]) => { if (longDate(d[k]) && d[k] > today(1)) out.push(['stop', 'The ' + t + ' is in the future. The site shows a post as soon as you commit it, so use today.']); }); if (!d.board && !d.toolchain && !d.odd.includes('board') && !d.odd.includes('toolchain') && D.blocks.some((b) => b.type === 'code' && /^(c|h|cpp|c\+\+|cc|asm|s|gas|armasm|rust|rs)$/i.test(b.data.lang))) out.push(['note', 'Add the board or toolchain in the post details, so readers can repeat this.']); if (D.blocks.some((b) => b.type === 'register' && !C.parseRegister(b.data.code).name)) out.push(['note', 'Give the register diagram a name, such as name: GPIOA_BSRR.']); if (d.draft) out.push(['note', 'This is a draft, so the site will not show it. Anyone can still read it in your public GitHub repository.']); if (h1) out.push(['note', 'The site prints the title from the post details, so remove the main heading or change it to level 2.']); }
  else if (!h1) out.push(['note', 'There is no main title (a line that starts with one #).']);
  for (const l of C.links(D)) if (!/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(l) && !have.has(norm(l)) && !/^\.\.\//.test(l)) out.push([S.sent ? 'note' : must, 'Linked but not attached: ' + l]);
  const na = D.blocks.filter((b) => b.type === 'image' && !b.data.alt.trim()).length; if (na) out.push(['note', na + (na > 1 ? ' images have' : ' image has') + ' no alt text. That is fine only for decoration.']);
  D.blocks.filter((b) => b.type === 'register').forEach((b) => { const e = C.parseRegister(b.data.code).errors; if (e.length) out.push([must, 'Register diagram, ' + e[0]]); });
  const holes = [...new Set(D.blocks.filter((b) => b.type !== 'code' && b.type !== 'register').flatMap((b) => (S.src.slice(b.start, b.end).match(/\[[^\]\[\n^!]{2,40}\](?![\[(:])/g) || [])).filter((x) => !/^\[[ xX]\]$/.test(x)))]; if (holes.length) out.push(['note', 'Placeholders still to fill in: ' + holes.slice(0, 4).join(', ') + (holes.length > 4 ? ' and ' + (holes.length - 4) + ' more' : '') + '.']);
  const un = S.files.filter((f) => !f.keep && !C.links(D).has(dirOf(f))); if (un.length) out.push(['note', 'Not used, so not sent: ' + un.map((f) => f.name).join(', ') + '.']);
  return out;
}
function publish() {
  const b = dialog('Continue on GitHub', true); if (!S.message) S.message = (S.sent ? 'Update ' : 'Add ') + (title() || 'post');
  const list = issues(), stop = list.some((x) => x[0] === 'stop'), files = sending();
  b.innerHTML = `<p class="lead">This page cannot commit for you. It prepares everything, and you press Commit on GitHub.</p><ol class="steps"><li><h3>Check the post</h3><ul class="chk"></ul></li><li><h3>Write the commit message</h3><div class="row2"><label class="fld wide"><span>Repository (owner/name)</span><input id="g-repo" autocomplete="off" spellcheck="false"></label><label class="fld"><span>Branch</span><input id="g-branch" autocomplete="off" spellcheck="false"></label></div><label class="ck"><input type="checkbox" id="g-sent"> This post is already on GitHub at this file path</label><label class="fld wide"><span>Commit message</span><input id="g-msg" autocomplete="off"></label><label class="fld wide"><span>Extended description (optional)</span><textarea id="g-desc" rows="2"></textarea></label><p class="hint2">Author: GitHub uses the account you are signed in to.</p><fieldset class="ppl"><legend>Co-authors</legend><div id="g-people"></div><button type="button" class="btn" id="g-add">Add co-author</button><p class="hint2">Use the email linked to their GitHub account, or their GitHub noreply address, so they get credit.</p></fieldset><details class="msgp"><summary>Message as GitHub will store it</summary><pre class="plain" id="g-full"></pre></details></li><li><h3>Send it to GitHub</h3><div id="g-send"></div></li><li><h3>When you have committed</h3><p>GitHub does not tell this page, so tell it yourself. Changes will then compare with this version. If this is a post, the site shows it a few minutes after you commit.</p><button type="button" class="btn" id="g-done">I committed it on GitHub</button></li></ol>`;
  const u = b.querySelector('.chk'); (list.length ? list : [['good', 'Nothing to fix.']]).forEach(([k, t]) => { const li = el(`<li class="is-${k}"></li>`); li.textContent = (k === 'stop' ? 'Must fix: ' : k === 'note' ? 'Check: ' : '') + t; u.append(li); });
  const bind = (id, k) => { const x = $(id); x.value = S[k]; x.oninput = () => { S[k] = x.value; Store.soon(); send(); }; }; $('g-sent').checked = S.sent; $('g-sent').onchange = () => { S.sent = $('g-sent').checked; const o = title() || 'post'; if (/^(Add|Update) /.test(S.message) && S.message.replace(/^(Add|Update) /, '') === o) { S.message = (S.sent ? 'Update ' : 'Add ') + o; $('g-msg').value = S.message; } Store.soon(); send(); }; bind('g-repo', 'repo'); bind('g-branch', 'branch'); bind('g-msg', 'message'); bind('g-desc', 'description');
  const people = (focus) => {
    const w = $('g-people'); w.textContent = '';
    S.people.forEach((p, i) => {
      const r = el(`<div class="person"><label class="fld"><span>Name</span><input id="p-n${i}" autocomplete="off" aria-describedby="p-e${i}"></label><label class="fld wide"><span>Email</span><input id="p-m${i}" type="email" autocomplete="off" aria-describedby="p-e${i}"></label><button type="button" class="ib">${svg(I.trash)}</button><p class="err" id="p-e${i}" hidden></p></div>`), [n, m] = r.querySelectorAll('input'), er = r.querySelector('.err'); n.value = p.name; m.value = p.email;
      const test = () => { const c = C.checkPerson(p, S.people.filter((_, k) => k < i)), t = [c.name, c.email].filter(Boolean).join(' '); er.hidden = !t; er.textContent = t; n.setAttribute('aria-invalid', !!c.name); m.setAttribute('aria-invalid', !!c.email); };
      n.oninput = () => { p.name = n.value; Store.soon(); send(); if (!er.hidden) test(); }; m.oninput = () => { p.email = m.value; Store.soon(); send(); if (!er.hidden) test(); }; r.addEventListener('focusout', (e) => { if (!r.contains(e.relatedTarget)) test(); });
      const x = r.querySelector('button'); x.setAttribute('aria-label', 'Remove co-author ' + (i + 1)); x.onclick = () => { S.people = S.people.filter((q) => q !== p); Store.soon(); people(); send(); $('g-add').focus(); }; w.append(r); if (focus && i === S.people.length - 1) n.focus();
    });
  };
  $('g-add').onclick = () => { S.people = [...S.people, { name: '', email: '' }]; people(true); send(); };
  const send = () => {
    const w = $('g-send'), why = []; if (stop) why.push('fix the items in step 1'); if (!/^[\w.-]+\/[\w.-]+$/.test(S.repo.trim())) why.push('enter the repository as owner/name'); if (!S.branch.trim() || /[\s~^:?*[\\]|\.\.|^\/|\/$/.test(S.branch.trim())) why.push('enter a valid branch'); if (!S.message.trim()) why.push('write a commit message'); if (S.people.some((p, i) => { const c = C.checkPerson(p, S.people.slice(0, i)); return c.name || c.email; })) why.push('complete or remove the co-authors');
    const m = C.commitMessage(S); $('g-full').textContent = m.full; w.textContent = ''; $('g-done').disabled = why.length > 0; if (why.length) { const p = el('<p class="err"></p>'); p.textContent = 'First, ' + why.join(', ') + '.'; w.append(p); return; }
    const h = C.handoff({ repo: S.repo.trim(), branch: S.branch.trim(), path: S.path }, S.src), ol = el('<ol class="sub"></ol>'), li = (t, ...x) => { const l = el('<li><p></p><div class="row2"></div></li>'); l.firstChild.textContent = t; l.lastChild.append(...x); ol.append(l); }, bt = (t, f) => { const x = el('<button type="button" class="btn"></button>'); x.textContent = t; x.onclick = f; return x; }, ln = (t, href) => { const x = el('<a class="btn go2" target="_blank" rel="noopener noreferrer"></a>'); x.textContent = t; x.href = href; return x; };
    const msg = () => li('Copy the message in two parts. On GitHub, paste them into the message and description boxes, then press Commit changes.', bt('Copy message', () => copy(m.subject, 'Message copied')), ...(m.body ? [bt('Copy description' + (S.people.length ? ' and co-authors' : ''), () => copy(m.body, 'Description copied'))] : []));
    if (files.length) {
      const top = S.path.includes('/') ? S.path.split('/')[0] : '';
      li(`Download the post with its ${files.length} file${files.length > 1 ? 's' : ''}, then unzip it.`, bt('Download .zip', saveZip)); li(top ? `Open GitHub's upload page and drag the unzipped "${top}" folder onto it. Everything goes in one commit.` : 'Open GitHub\u2019s upload page and drag everything you unzipped onto it.', ln('Open upload page', h.upload)); msg();
    } else if (S.sent) { li('Copy the post.', bt('Copy Markdown', () => copy(S.src, 'Post copied'))); li('Open the file on GitHub, select all the old text and paste.', ln('Open file on GitHub', h.edit)); msg(); }
    else if (h.fits) { li('Open GitHub with the post already filled in.', ln('Open GitHub', h.url)); msg(); }
    else { li('This post is too long to travel in a link, so copy it first.', bt('Copy Markdown', () => copy(S.src, 'Post copied'))); li('Open a new file on GitHub with the name filled in, then paste.', ln('Open GitHub', h.url)); msg(); }
    w.append(ol);
  };
  people(); send(); $('g-done').onclick = async () => { S.base = S.src; S.sent = true; S.message = ''; const y = await Store.archive('Marked as committed'); Store.save(); dlg.close(); toast('Marked as committed.' + (y ? ' A copy is under Earlier copies.' : ' This browser could not keep a copy of it.'), null, null, !y); };
}
async function copies() {
  const b = dialog('Earlier copies', true); let r = []; try { r = (await Store.all()).filter((x) => x.id !== 'current').sort((a, c) => c.time - a.time); } catch (e) { b.append(el('<p class="lead">This browser is not letting the page keep copies.</p>')); return; }
  b.append(el('<p class="lead">Kept in this browser only. Clearing browser data removes them, so download anything important.</p>')); if (!r.length) b.append(el('<p>No earlier copies yet.</p>')); const u = el('<ul class="cps"></ul>'); b.append(u);
  r.forEach((x) => { const li = el('<li><span class="fn"><b></b><small></small></span><button type="button" class="btn">Open</button><button type="button" class="btn">Delete</button></li>'), h = C.parse(x.src).blocks.find((k) => k.type === 'heading'), pd = C.readPost(x.src); li.querySelector('b').textContent = pd && pd.title || (h ? h.data.text : 'Untitled'); li.querySelector('small').textContent = x.label + ' \u00b7 ' + new Date(x.time).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }); const [o, d] = li.querySelectorAll('button'); o.onclick = async () => { if (!await swap('Before opening a copy')) return; load(x); Store.save(); dlg.close(); all(); }; d.onclick = async () => { if (d.textContent === 'Delete') { d.textContent = 'Delete for good?'; return; } await Store.run('readwrite', (s) => s.delete(x.id)); li.remove(); }; u.append(li); });
}
async function swap(label) { if (S.src === S.base && !S.files.length) return true; const y = await Store.archive(label); if (!y) toast('This browser cannot keep a copy, so nothing was replaced. Download your post first.', 'Download .zip', saveZip, true); return y; }
function keys() {
  const b = dialog('Keyboard shortcuts'), K = [['Write, Blocks, Preview in turn', MOD + 'Shift P'], ['Continue on GitHub', MOD + 'S'], ['Undo, redo', MOD + 'Z, ' + (MAC ? MOD + 'Shift Z' : MOD + 'Y')], ['Bold, italic, code, link', MOD + 'B, I, E, K'], ['Numbered list, bulleted list, quote', MOD + 'Shift 7, 8, .'], ['Leave the text box', 'Esc, then Tab'], ['Between blocks', '\u2191 \u2193'], ['Edit a block, finish', 'Enter, Esc'], ['Move a block', (MAC ? 'Option' : 'Alt') + ' \u2191 \u2193'], ['Add a block', '/'], ['Delete a block', 'Delete']], u = el('<ul class="kl"></ul>'); K.forEach(([t, k]) => { const li = el('<li><span></span><kbd></kbd></li>'); li.firstChild.textContent = t; li.lastChild.textContent = k; u.append(li); }); b.append(u);
}
function moreMenu() {
  if (!menu.hidden && menu.dataset.k === 'more') return menuOff(); menu.dataset.k = 'more'; menu.innerHTML = '<ul role="menu" aria-label="More actions"></ul>'; const u = menu.firstChild;
  [['New post', async () => { if (!await swap('Before a new post')) return; fresh(); }], ['Open a .md file', () => $('open').click()], ['Download .md', () => saveFile(parts().name, new Blob([S.src], { type: 'text/markdown' }))], ['Download .zip with files', saveZip], ['Copy Markdown', () => copy(S.src, 'Markdown copied')], ['Show changes', changes], ['Earlier copies', copies], ['Open the sample post', async () => { if (await swap('Before the sample')) sample(); }], ['Keyboard shortcuts', keys]].forEach(([t, f]) => { const b = el('<li role="none"><button type="button" role="menuitem"></button></li>'); b.firstChild.textContent = t; b.firstChild.onclick = () => { menuOff(); f(); }; u.append(b); });
  u.onkeydown = (e) => { const bs = [...u.querySelectorAll('button')], d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); bs[(bs.indexOf(document.activeElement) + d + bs.length) % bs.length].focus(); } if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); menuOff(); $('more').focus(); } };
  $('more').setAttribute('aria-expanded', 'true'); place($('more')); u.querySelector('button').focus();
}

/* ---- Start ---- */
const today = (add = 0) => { const t = new Date(Date.now() + add * 864e5), z = (n) => String(n).padStart(2, '0'); return t.getFullYear() + '-' + z(t.getMonth() + 1) + '-' + z(t.getDate()); };
function fresh() { S.view = 'blocks'; start('---\ntitle: ""\ndate: ' + today() + '\n---\n\nWrite here\n', []); S.auto = true; edit(0); }
function start(src, files, path) { Object.assign(S, { src, base: src, files, auto: false, path: path || C.postPath(title_(src)), message: '', description: '', people: [], sent: false, allow: false }); undo = []; redo = []; ses = null; sel = 0; Store.soon(); all(); }
const title_ = (src) => { const d = C.readPost(src); if (d) return d.title; const h = C.parse(src).blocks.find((b) => b.type === 'heading'); return h ? h.data.text : ''; };
function sample() {
  const led = /```c \{file="led\.c"\}\n([\s\S]*?)```/.exec(RLSample)[1], f = (name, text, type) => { const blob = new Blob([text], { type }); return { name, size: blob.size, type, blob }; };
  start(RLSample, [f('odr-vs-bsrr.svg', LEDSVG, 'image/svg+xml'), f('led.c', led, 'text/x-c')], 'content/posts/toggle-a-gpio/index.md');
}
$('theme').innerHTML = svg(I.moon, 18); $('more').innerHTML = svg(I.more, 18);
$('theme').onclick = () => { S.theme = app.dataset.theme === 'dark' ? 'light' : 'dark'; Store.soon(); if (ses) finish(false); all(); };
$('design').onchange = (e) => { S.design = e.target.value; try { history.replaceState(null, '', '#' + S.design); } catch (x) { /* the design still changes */ } Store.soon(); if (ses) finish(false); all(); };
$('path').oninput = (e) => { S.path = e.target.value.trim(); S.auto = false; pathCheck(); Store.soon(); };
$('more').onclick = moreMenu; $('go').onclick = publish; $('changes').onclick = changes;
document.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => go(b.dataset.v); b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const v = ['write', 'blocks', 'preview'], n = v[(v.indexOf(S.view) + d + 3) % 3]; go(n); $('t-' + n).focus(); }; });
$('open').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let t; try { t = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await f.arrayBuffer()); } catch (x) { toast(f.name + ' is not saved as UTF-8 text, so opening it would damage it. Nothing was changed.', null, null, true); return; } if (await swap('Before opening ' + f.name)) start(t, [], /^index\.md$/i.test(f.name) ? undefined : 'content/posts/' + C.safeName(f.name, []).replace(/\.(md|markdown)$/i, '') + '/index.md'); };
document.addEventListener('keydown', (e) => {
  const m = MAC ? e.metaKey : e.ctrlKey, k = e.key.toLowerCase(); if (!m || e.altKey) return;
  if (k === 's') { e.preventDefault(); if (!dlg.open) publish(); return; } if (dlg.open) return;
  if (e.shiftKey && k === 'p') { e.preventDefault(); const v = ['write', 'blocks', 'preview'], n = v[(v.indexOf(S.view) + 1) % 3]; go(n); $('t-' + n).focus(); return; }
  if (e.target.matches('input') && !e.target.closest('.edit')) return;
  if (k === 'z') { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); } if (k === 'y' && !MAC) { e.preventDefault(); doRedo(); }
});
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (DESIGNS.includes(h) && h !== S.design) { S.design = h; if (ses) finish(false); all(); } });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!S.theme && !ses) all(); });
new MutationObserver(() => { if (!S.theme && !ses) all(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
addEventListener('pagehide', () => Store.save()); document.addEventListener('visibilitychange', () => { if (document.hidden) Store.save(); });
if (window.claude && claude.use) claude.use('downloads').then((d) => { Down = d || false; }, () => { Down = false; });
(async () => {
  let r = null; try { await Store.open(); r = await Store.get('current'); } catch (e) { /* the first save reports it */ }
  const h = location.hash.slice(1);
  if (r) { load(r); Store.rev = r.rev; status('Saved in this browser'); } else if (h === 'sample') sample(); else { fresh(); finish(false); }
  if (DESIGNS.includes(h)) S.design = h; all(); if (!r && h !== 'sample') edit(0); document.documentElement.dataset.ready = '1';
})();
}
