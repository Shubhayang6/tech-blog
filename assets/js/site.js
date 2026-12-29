// Search, reading settings and small helpers. The site reads fine without this file.
{
  const root = document.documentElement, page = document.body, $ = (id) => document.getElementById(id);
  const MOD = /Mac|iP/.test(navigator.platform || '') ? '\u2318' : 'Ctrl ';
  const KEY = 'rl', S = { theme: 'system', size: 1, single: true };
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* use the defaults */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* the choice lasts for this page */ } };
  const dark = matchMedia('(prefers-color-scheme: dark)'), say = (t) => { $('say').textContent = ''; setTimeout(() => { $('say').textContent = t; }, 30); };

  function paint() {
    root.dataset.theme = S.theme === 'system' ? (dark.matches ? 'dark' : 'light') : S.theme;
    page.style.setProperty('--scale', [0.9, 1, 1.12, 1.25][S.size] || 1);
    document.querySelectorAll('[data-seg]').forEach((g) => g.querySelectorAll('button').forEach((b) => { const on = b.dataset.v === String(S[g.dataset.seg]); b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }));
    document.querySelector('[data-do=single]').textContent = 'Single-key shortcuts: ' + (S.single ? 'on' : 'off');
  }
  document.querySelectorAll('[data-mod]').forEach((k) => { k.textContent = MOD + k.dataset.mod; });
  dark.addEventListener('change', paint);
  addEventListener('storage', (e) => { if (e.key === KEY) { try { Object.assign(S, JSON.parse(e.newValue)); } catch (x) { return; } paint(); } });

  const pop = $('pop'), aa = $('aa');
  const popShow = (on) => { pop.hidden = !on; aa.setAttribute('aria-expanded', on); };
  document.addEventListener('pointerdown', (e) => { if (!pop.hidden && !e.target.closest('.tools')) popShow(false); });
  document.querySelector('.tools').addEventListener('focusout', (e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) popShow(false); });
  document.querySelectorAll('[data-seg]').forEach((g) => {
    const set = (b) => { const k = g.dataset.seg; S[k] = k === 'size' ? +b.dataset.v : b.dataset.v; keep(); paint(); track(); };
    g.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) set(b); });
    g.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const bs = [...g.querySelectorAll('button')], n = bs[(bs.indexOf(document.activeElement) + d + bs.length) % bs.length]; n.focus(); set(n); });
  });

  // Search: one small file with every post, fetched the first time the dialog opens.
  const find = $('find'), q = $('q'), res = $('res');
  let posts = null, failed = false, hits = [], sel = 0;
  const heads = [...document.querySelectorAll('.body h2[id], .body h3[id]')];
  const commands = [['Switch light or dark', 'T', 'theme'], ['Focus mode', 'F', 'focus'], ['Keyboard shortcuts', '?', 'keys']];
  function search() {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const score = (title, extra, body) => words.every((w) => (title + ' ' + extra + ' ' + body).toLowerCase().includes(w)) ? words.reduce((n, w) => n + (title.toLowerCase().includes(w) ? 4 : extra.toLowerCase().includes(w) ? 2 : 1), 1) : 0;
    const p = (posts || []).map((x) => ({ t: x.t, k: x.k || 'Post', href: x.u, n: score(x.t, x.s + ' ' + x.k + ' ' + x.g, x.b) })).filter((x) => x.n).sort((a, b) => b.n - a.n).slice(0, 12);
    const s = heads.map((h) => ({ t: h.textContent, k: 'On this page', href: '#' + h.id, n: score(h.textContent, '', '') })).filter((x) => x.n);
    const c = commands.map(([t, k, act]) => ({ t, k, act, n: score(t, 'command', '') })).filter((x) => x.n);
    hits = [...p, ...s, ...c]; sel = Math.min(sel, Math.max(0, hits.length - 1)); res.textContent = '';
    hits.forEach((h, i) => {
      const li = document.createElement('li'), a = document.createElement('a'), k = document.createElement('span');
      li.id = 'opt' + i; li.setAttribute('role', 'option'); a.href = h.href || '#'; a.tabIndex = -1; a.textContent = h.t; k.className = 'k'; k.textContent = h.k; a.append(k); li.append(a);
      li.addEventListener('pointermove', () => { if (sel !== i) { sel = i; mark(); } });
      a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey) return; find.close(); if (h.act) { e.preventDefault(); DO[h.act](); } });
      res.append(li);
    });
    if (failed || !hits.length) { const li = document.createElement('li'); li.className = 'none'; li.setAttribute('role', 'presentation'); li.textContent = failed ? 'The list of posts did not load. Use the Posts page instead.' : `No posts match \u201c${q.value.trim()}\u201d.`; res.append(li); }
    $('count').textContent = words.length ? hits.length + (hits.length === 1 ? ' result' : ' results') : ''; mark();
  }
  function mark() { [...res.querySelectorAll('[role=option]')].forEach((l, i) => { l.setAttribute('aria-selected', i === sel); if (i === sel) l.scrollIntoView({ block: 'nearest' }); }); if (hits.length) q.setAttribute('aria-activedescendant', 'opt' + sel); else q.removeAttribute('aria-activedescendant'); }
  q.addEventListener('input', () => { sel = 0; search(); });
  q.addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d && hits.length) { e.preventDefault(); sel = (sel + d + hits.length) % hits.length; mark(); }
    if (e.key === 'Enter' && !e.isComposing && hits[sel]) { e.preventDefault(); res.querySelectorAll('[role=option] a')[sel].click(); }
  });

  const DO = {
    search() { popShow(false); q.value = ''; sel = 0; search(); if (!find.open) find.showModal(); q.focus(); if (!posts) fetch(page.dataset.index).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((d) => { posts = d; failed = false; search(); }, () => { failed = true; search(); }); },
    theme() { S.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; keep(); paint(); },
    aa() { popShow(pop.hidden); },
    focus() { const on = page.dataset.focus !== 'true'; page.dataset.focus = on; popShow(false); (on ? document.querySelector('.exit') : $('main')).focus({ preventScroll: true }); say(on ? 'Focus mode on' : 'Focus mode off'); track(); },
    keys() { popShow(false); if (!$('keys').open) $('keys').showModal(); },
    single() { S.single = !S.single; keep(); paint(); }
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]'); if (b) return DO[b.dataset.do]();
    if (e.target.closest('[data-close]')) return e.target.closest('dialog').close();
    if (e.target.matches && e.target.matches('dialog')) return e.target.close();
    const c = e.target.closest('[data-copy]'); if (c) copy(c);
  });
  async function copy(b) {
    const pre = b.closest('.code').querySelector('pre'); let t = 'Copied';
    try { await navigator.clipboard.writeText(pre.textContent.replace(/\n$/, '')); } catch (e) { getSelection().selectAllChildren(pre); t = 'Press ' + MOD + 'C'; }
    b.textContent = t; say(t === 'Copied' ? 'Code copied' : 'Code selected. ' + t); setTimeout(() => { b.textContent = 'Copy'; }, 2000);
  }
  document.addEventListener('keydown', (e) => {
    const busy = document.querySelector('dialog[open]');
    if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!busy) DO.search(); return; }
    if (busy) return;
    if (e.key === 'Escape') { if (!pop.hidden) { popShow(false); aa.focus(); } else if (page.dataset.focus === 'true') DO.focus(); return; }
    if (!S.single || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
    const f = { '/': 'search', '?': 'keys', t: 'theme', f: 'focus' }[e.key.toLowerCase()]; if (f) { e.preventDefault(); DO[f](); }
  });

  // Reading position: the 32 ticks and the current line in Contents.
  const body = page.dataset.page === 'post' && document.querySelector('.body'), links = [...document.querySelectorAll('.toc a')];
  function track() {
    if (!body) return; const r = body.getBoundingClientRect(), p = r.height <= innerHeight ? 0 : Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    page.style.setProperty('--progress', p.toFixed(4)); let cur = null;
    for (const h of heads) if (h.getBoundingClientRect().top < innerHeight * 0.35) cur = h; if (p > 0.98) cur = heads[heads.length - 1];
    links.forEach((a) => { if (cur && decodeURIComponent(a.hash.slice(1)) === cur.id) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', track, { passive: true }); addEventListener('resize', track);
  paint(); track();
}
