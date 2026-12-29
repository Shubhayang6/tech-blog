/* Register Level editor: text engine. Pure functions only: no page, storage, clock or network.
   Rule: every edit changes only its own range of the file. All other characters stay as they are. */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make;
  else root.RLCore = make;
})(typeof self !== 'undefined' ? self : this, function (markdownit, footnote) {
  'use strict';
  const ALERTS = { NOTE: 'Note', TIP: 'Tip', IMPORTANT: 'Important', WARNING: 'Warning', CAUTION: 'Caution' };
  const ICON = {
    note: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/>',
    warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/>'
  };
  const icon = (k) => '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg>';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---- Markdown reader ---- */
  const md = markdownit({ html: true, linkify: true }).use(footnote);

  md.core.ruler.after('block', 'rl_alerts', (st) => {
    const t = st.tokens;
    for (let i = 0; i < t.length; i++) {
      if (t[i].type !== 'blockquote_open' || t[i].level !== 0 || !t[i + 2] || t[i + 2].type !== 'inline') continue;
      const m = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\n|$)/i.exec(t[i + 2].content);
      if (!m) continue;
      let end = i, depth = 0;
      for (; end < t.length; end++) { if (t[end].type === 'blockquote_open') depth++; if (t[end].type === 'blockquote_close' && --depth === 0) break; }
      t[i].meta = t[end].meta = { alert: m[1].toUpperCase() };
      t[i + 2].content = t[i + 2].content.slice(m[0].length);
      if (!t[i + 2].content) t[i + 1].hidden = t[i + 3].hidden = true;
    }
  });
  md.core.ruler.after('inline', 'rl_inline', (st) => {
    const t = st.tokens, seen = Object.create(null);
    for (let i = 0; i < t.length; i++) {
      if (t[i].type === 'heading_open') {
        const text = t[i + 1].children.filter((c) => c.type === 'text' || c.type === 'code_inline').map((c) => c.content).join('');
        let id = slug(text) || 'section';
        if (seen[id] !== undefined) id += '-' + ++seen[id]; else seen[id] = 0;
        t[i].attrSet('id', id);
      }
      if (t[i].type === 'inline' && i > 0 && t[i - 1].type === 'paragraph_open') {
        const kids = t[i].children;
        if (i > 1 && t[i - 2].type === 'list_item_open' && kids[0] && kids[0].type === 'text') {
          const m = /^\[([ xX])\][ \t]+/.exec(kids[0].content);
          if (m) {
            kids[0].content = kids[0].content.slice(m[0].length);
            const box = new st.Token('html_inline', '', 0);
            box.content = '<input type="checkbox" disabled' + (m[1] === ' ' ? '' : ' checked') + '> ';
            kids.unshift(box); t[i - 2].attrJoin('class', 'task');
          }
        }
        if (kids.length === 1 && kids[0].type === 'image' && t[i - 1].level === 0) t[i - 1].meta = t[i + 1].meta = { figure: kids[0].attrGet('title') || '' };
      }
    }
  });
  const R = md.renderer.rules;
  R.paragraph_open = (t, i) => t[i].hidden ? '' : t[i].meta ? '<figure class="pic">' : '<p>';
  R.paragraph_close = (t, i) => t[i].hidden ? '' : t[i].meta ? (t[i].meta.figure ? '<figcaption class="cap">' + esc(t[i].meta.figure) + '</figcaption>' : '') + '</figure>\n' : '</p>\n';
  R.blockquote_open = (t, i) => {
    if (!t[i].meta) return '<blockquote>';
    const a = t[i].meta.alert, w = a === 'WARNING' || a === 'CAUTION';
    return '<aside class="note' + (w ? ' warn' : '') + '"><b>' + icon(w ? 'warn' : 'note') + ALERTS[a] + '</b>';
  };
  R.blockquote_close = (t, i) => t[i].meta ? '</aside>\n' : '</blockquote>\n';
  R.table_open = () => '<div class="tbl wide" tabindex="0" role="region" aria-label="Table"><table>';
  R.table_close = () => '</table></div>\n';
  R.th_open = R.td_open = (t, i) => { const a = /text-align:(\w+)/.exec(t[i].attrGet('style') || ''); return '<' + t[i].tag + (a ? ' class="a-' + a[1] + '"' : '') + '>'; };
  R.fence = (t, i) => {
    const { lang, file } = fenceInfo(md.utils.unescapeAll(t[i].info));
    if (lang === 'register') return registerHtml(t[i].content);
    return codeHtml(t[i].content, lang, file);
  };
  R.code_block = (t, i) => codeHtml(t[i].content, '', '');

  function slug(s) { return s.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-'); }

  const KW = {
    c: 'auto|bool|break|case|char|const|continue|default|do|double|else|enum|extern|false|float|for|goto|if|inline|int|long|register|return|short|signed|sizeof|static|struct|switch|true|typedef|union|unsigned|void|volatile|while|class|public|private|template|namespace|using|new|delete|u?int(?:8|16|32|64)_t|size_t',
    js: 'async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|false|finally|for|from|function|if|import|in|instanceof|let|new|null|of|return|static|super|switch|this|throw|true|try|typeof|undefined|var|void|while|yield|interface|type',
    py: 'and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield',
    sh: 'if|then|else|elif|fi|for|in|do|done|while|case|esac|function|return|export|local|echo|cd|set|exit'
  };
  const FAM = { c: 'c', h: 'c', cpp: 'c', 'c++': 'c', cc: 'c', js: 'js', ts: 'js', javascript: 'js', typescript: 'js', json: 'js', py: 'py', python: 'py', sh: 'sh', bash: 'sh', shell: 'sh', make: 'sh', yaml: 'sh', yml: 'sh', toml: 'sh' };
  function highlight(code, lang) {
    const f = FAM[lang.toLowerCase()]; if (!f) return esc(code);
    const com = f === 'c' || f === 'js' ? '\\/\\*[\\s\\S]*?(?:\\*\\/|$)|\\/\\/[^\\n]*' : '#[^\\n]*';
    const re = new RegExp('(' + com + ')|("(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?)|' + (f === 'c' ? '(^[ \\t]*#[ \\t]*\\w+|\\b(?:' + KW[f] + ')\\b)' : '(\\b(?:' + KW[f] + ')\\b)'), 'gm');
    let out = '', at = 0, m;
    while ((m = re.exec(code))) {
      if (!m[0]) { re.lastIndex++; continue; }
      out += esc(code.slice(at, m.index));
      out += m[1] ? '<span class="com">' + esc(m[0]) + '</span>' : m[3] ? '<span class="kw">' + esc(m[0]) + '</span>' : esc(m[0]);
      at = m.index + m[0].length;
    }
    return out + esc(code.slice(at));
  }
  /* The line after ```: c {file="led.c"}. The older form, c led.c, is still read. */
  function fenceInfo(info) {
    const m = /^([^\s{]*)\s*([\s\S]*)$/.exec(info.trim()), a = /^\{([\s\S]*)\}$/.exec(m[2]); if (!a) return { lang: m[1], file: m[2], extra: '' };
    const f = /(^|[\s,])file\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s,}]+))/.exec(a[1]);
    return { lang: m[1], file: f ? f[2] || f[3] || f[4] || '' : '', extra: (f ? a[1].replace(f[0], '') : a[1]).trim() };
  }
  function codeHtml(code, lang, file) {
    const name = file || lang || 'Code';
    return '<div class="code wide"><div class="file"><span>' + esc(name) + '</span><button type="button" class="copy" data-copy>Copy</button></div><pre tabindex="0" role="region" aria-label="' + esc(name) + '">' + highlight(code.replace(/\n$/, ''), lang) + '</pre></div>\n';
  }

  /* ---- Register block ---- */
  function parseRegister(text) {
    const r = { name: '', width: 32, mark: [], caption: '', fields: [], errors: [] };
    const used = {};
    text.split('\n').forEach((line, n) => {
      const s = line.trim(); if (!s) return;
      const bad = (why) => r.errors.push('Line ' + (n + 1) + ': ' + why);
      let m = /^(name|width|mark|caption)\s*:\s*(.*)$/i.exec(s);
      if (m) {
        const k = m[1].toLowerCase();
        if (k === 'width') { const w = Number(m[2]); if ([8, 16, 32].includes(w)) r.width = w; else bad('width must be 8, 16 or 32.'); }
        else if (k === 'mark') r.mark = m[2].split(/[\s,]+/).filter(Boolean).map(Number).filter((x) => Number.isInteger(x));
        else r[k] = m[2];
        return;
      }
      m = /^(\d+)(?::(\d+))?\s+([A-Za-z_]\w*)(?:\[(\d+):(\d+)\])?(?:\s+(rw|ro|wo|r|w|rc|rs|rc_w0|rc_w1)(?=\s|$))?\s*(.*)$/.exec(s);
      if (!m) return bad('expected "31:16 NAME w What it does".');
      const hi = +m[1], lo = m[2] === undefined ? hi : +m[2];
      if (lo > hi) return bad('write the higher bit first.');
      if (hi >= r.width) return bad('bit ' + hi + ' is outside a ' + r.width + '-bit register.');
      for (let b = lo; b <= hi; b++) { if (used[b]) return bad('bit ' + b + ' is already used by ' + used[b] + '.'); }
      for (let b = lo; b <= hi; b++) used[b] = m[3];
      r.fields.push({ hi, lo, name: m[3], ilo: m[5] === undefined ? null : +m[5], access: m[6] || '', text: m[7] });
    });
    r.mark.forEach((b) => { if (b >= r.width) r.errors.push('mark: bit ' + b + ' is outside the register.'); });
    return r;
  }
  function registerHtml(text) {
    const r = parseRegister(text);
    if (r.errors.length) return '<div class="note warn"><b>' + icon('warn') + 'Register needs fixing</b>' + r.errors.map(esc).join('<br>') + '</div><pre class="plain">' + esc(text) + '</pre>\n';
    const at = (b) => r.fields.find((f) => b <= f.hi && b >= f.lo);
    let h = '', whole = new Set();
    for (let top = r.width - 1; top > 0; top -= 16) {
      const low = Math.max(0, top - 15), f = at(top), one = f && f.hi === top && f.lo === low;
      if (one) whole.add(f);
      h += '<div class="half"><b>' + (one ? f.hi + ':' + f.lo + ' ' + esc(f.name) + (f.access ? ' ' + f.access : '') : 'Bits ' + top + ' to ' + low) + '</b><span>' + (one ? esc(f.text) : '') + '</span></div><div class="bits' + (top - low < 8 ? ' b8' : '') + '">';
      for (let b = top; b >= low; b--) {
        const x = at(b), label = !x ? '\u2013' : x.ilo === null ? x.name : x.name + (x.ilo + b - x.lo);
        h += '<span class="bit' + (r.mark.includes(b) ? ' on' : '') + '"><i>' + b + '</i>' + esc(label) + '</span>';
      }
      h += '</div>';
    }
    const rest = r.fields.filter((f) => !whole.has(f));
    if (rest.length) h += '<dl class="fields">' + rest.map((f) => '<div><dt>' + (f.hi === f.lo ? f.hi : f.hi + ':' + f.lo) + ' ' + esc(f.name) + (f.access ? ' <span>' + f.access + '</span>' : '') + '</dt><dd>' + esc(f.text) + '</dd></div>').join('') + '</dl>';
    let cap = [r.name, r.caption].filter(Boolean).join('. ');
    const marked = [...new Set(r.mark)].sort((a, b) => b - a).map((b) => { const x = at(b); return 'bit ' + b + (x ? ' (' + (x.ilo === null ? x.name : x.name + (x.ilo + b - x.lo)) + ')' : ''); });
    if (marked.length) cap += (cap ? (/[.!?]$/.test(cap) ? ' ' : '. ') : '') + 'Marked: ' + marked.join(', ') + '.';
    return '<figure class="reg wide"><div class="scroll" tabindex="0" role="group" aria-label="' + esc((r.name || 'Register') + ', ' + r.width + ' bits. ' + r.fields.map((f) => f.hi + ' to ' + f.lo + ' ' + f.name + (f.access ? ' ' + f.access : '') + ' ' + f.text).join('. ')) + '"><div class="regs">' + h + '</div></div>' + (cap ? '<figcaption class="cap">' + esc(cap) + '</figcaption>' : '') + '</figure>\n';
  }

  /* ---- Lines and endings ---- */
  function lineTable(src) {
    const out = [], re = /\r\n?|\n/g; let at = 0, m;
    while ((m = re.exec(src))) { out.push({ start: at, end: m.index }); at = re.lastIndex; }
    out.push({ start: at, end: src.length });
    return out;
  }
  const eol = (src) => { const m = /\r\n?|\n/.exec(src); return m ? m[0] : '\n'; };
  const toLF = (s) => s.replace(/\r\n?/g, '\n');
  const breaks = (s) => (s.match(/\r\n?|\n/g) || []).length;

  /* ---- Blocks: ordered ranges that, with the gaps between them, rebuild the file exactly ---- */
  function parse(src) {
    const blocks = [];
    let body = src.charCodeAt(0) === 0xfeff ? 1 : 0;
    const fm = /^---[ \t]*(?:\r\n?|\n)(?:[\s\S]*?(?:\r\n?|\n))??(?:---|\.\.\.)[ \t]*(?=\r|\n|$)/.exec(src.slice(body));
    if (fm) { blocks.push({ type: 'frontmatter', start: body, end: body + fm[0].length, data: {}, tokens: null }); body += fm[0].length; }
    const text = src.slice(body), L = lineTable(text), env = {}, tokens = md.parse(text, env);
    const blank = (n) => !text.slice(L[n].start, L[n].end).trim();
    const found = [];
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t.type === 'footnote_block_open') { while (i < tokens.length && tokens[i].type !== 'footnote_block_close') i++; continue; }
      let j = i;
      if (t.nesting === 1) { let d = 0; for (; j < tokens.length; j++) { d += tokens[j].nesting; if (d === 0) break; } }
      if (t.map) found.push({ from: t.map[0], to: Math.min(t.map[1], L.length), a: i, b: j + 1 });
      i = j;
    }
    /* Keep a <details> group together even when blank lines split it. */
    for (let i = 0; i < found.length; i++) {
      const head = tokens[found[i].a];
      if (head.type !== 'html_block' || !/^\s*<details/i.test(head.content)) continue;
      let depth = 0, k = i;
      for (; k < found.length; k++) {
        const c = tokens[found[k].a]; if (c.type !== 'html_block') continue;
        depth += (c.content.match(/<details/gi) || []).length - (c.content.match(/<\/details/gi) || []).length;
        if (depth <= 0) break;
      }
      if (k > i && k < found.length) { found[i].to = found[k].to; found[i].b = found[k].b; found.splice(i + 1, k - i); }
    }
    const raw = (from, to) => {
      while (from < to && blank(from)) from++;
      while (to > from && blank(to - 1)) to--;
      if (from < to) add('raw', from, to, null);
    };
    const add = (type, from, to, tk) => {
      const start = body + L[from].start, end = body + L[to - 1].end;
      const b = { type, start, end, data: {}, tokens: tk };
      describe(b, toLF(src.slice(start, end))); blocks.push(b);
    };
    let at = 0;
    for (const f of found) {
      let to = f.to; while (to > f.from && blank(to - 1)) to--;
      if (f.from < at || to <= f.from) continue;
      raw(at, f.from);
      add(tokens[f.a].type, f.from, to, tokens.slice(f.a, f.b)); at = to;
    }
    raw(at, L.length);
    return { blocks, env, tokens, body };
  }
  function describe(b, s) {
    const t = b.tokens;
    if (!t) {
      b.data.label = /^\s{0,3}\[\^/.test(s) ? 'Footnote' : /^\s{0,3}\[[^\]]+\]:/.test(s) ? 'Link definitions' : 'Markdown';
      return;
    }
    switch (t[0].type) {
      case 'heading_open': b.type = 'heading'; b.data = { level: +t[0].tag[1], text: t[1].content, id: t[0].attrGet('id') }; break;
      case 'paragraph_open': {
        b.type = 'paragraph'; const k = t[1].children;
        if (t[0].meta) { b.type = 'image'; b.data = { src: safeDecode(k[0].attrGet('src')), raw: k[0].attrGet('src'), alt: md.utils.unescapeMd(k[0].content), title: k[0].attrGet('title') || '' }; }
        else if (k.length === 3 && k[0].type === 'link_open' && k[1].type === 'text' && !k[0].attrGet('title') && !/^(https?:|mailto:|#)/i.test(k[0].attrGet('href'))) { b.type = 'file'; b.data = { src: safeDecode(k[0].attrGet('href')), raw: k[0].attrGet('href'), text: k[1].content }; }
        break;
      }
      case 'bullet_list_open': case 'ordered_list_open': b.type = t.some((x) => x.type === 'list_item_open' && /task/.test(x.attrGet('class') || '')) ? 'tasks' : t[0].type === 'bullet_list_open' ? 'bullets' : 'numbers'; break;
      case 'fence': {
        const info = fenceInfo(t[0].info);
        b.type = info.lang === 'register' ? 'register' : 'code';
        b.data = { ...info, code: t[0].content.replace(/\n$/, '') }; break;
      }
      case 'code_block': b.type = 'raw'; b.data.label = 'Indented code'; break;
      case 'table_open': {
        b.type = 'table'; const rows = [], align = []; let row;
        t.forEach((x, i) => { if (x.type === 'tr_open') rows.push(row = []); if (x.type === 'th_open') { const m = /:(\w+)/.exec(x.attrGet('style') || ''); align.push(m ? m[1] : ''); } if (x.type === 'inline') row.push(x.content); });
        b.data = { align, rows }; break;
      }
      case 'blockquote_open':
        if (t[0].meta) { b.type = 'alert'; b.data = { kind: t[0].meta.alert, text: s.split('\n').slice(1).map((l) => l.replace(/^\s{0,3}>[ \t]?/, '')).join('\n') }; }
        else b.type = 'quote';
        break;
      case 'hr': b.type = 'divider'; break;
      case 'html_block': b.type = /^\s*<details/i.test(s) ? 'details' : 'raw'; b.data.label = /^\s*<!--/.test(s) ? 'Comment' : 'HTML'; break;
      default: b.type = 'raw'; b.data.label = 'Markdown';
    }
  }
  const safeDecode = (s) => { try { return decodeURI(s || ''); } catch (e) { return s || ''; } };
  /* True when blocks and gaps rebuild the file and nothing but white space sits in a gap. */
  function sound(src, blocks) {
    let at = 0;
    for (const b of blocks) { if (b.start < at || b.end <= b.start || src.slice(at, b.start).trim()) return false; at = b.end; }
    return at <= src.length && !src.slice(at).trim();
  }

  function serialize(type, d) {
    const cell = (s) => toLF(String(s)).replace(/\n/g, ' ').replace(/\\?\|/g, '\\|').trim();
    switch (type) {
      case 'heading': return '#'.repeat(d.level) + ' ' + toLF(d.text).replace(/\n/g, ' ').trim().replace(/(^|\s)(#+)$/, '$1\\$2');
      case 'code': case 'register': {
        const runs = (d.code.match(/^[ \t]*`{3,}/gm) || []).map((x) => x.trim().length), f = '`'.repeat(Math.max(3, ...runs.map((x) => x + 1)));
        const file = toLF(d.file || '').replace(/["`\n]/g, ''), a = [file ? 'file="' + file + '"' : '', d.extra].filter(Boolean).join(' ');
        return f + [d.lang || (a ? 'text' : ''), a ? '{' + a + '}' : ''].filter(Boolean).join(' ').replace(/`/g, '') + '\n' + toLF(d.code) + '\n' + f;
      }
      case 'alert': return '> [!' + d.kind + ']\n' + toLF(d.text).split('\n').map((l) => l ? '> ' + l : '>').join('\n');
      case 'image': return '![' + d.alt.replace(/[\[\]\\]/g, '\\$&').replace(/\n/g, ' ') + '](' + link(d.src, d.raw) + (d.title ? ' "' + d.title.replace(/["\\]/g, '\\$&').replace(/\n/g, ' ') + '"' : '') + ')';
      case 'file': return '[' + (d.text || d.src).replace(/[\[\]\\]/g, '\\$&') + '](' + link(d.src, d.raw) + ')';
      case 'table': {
        const n = Math.max(...d.rows.map((r) => r.length)), line = (r) => '| ' + Array.from({ length: n }, (_, i) => cell(r[i] || '')).join(' | ') + ' |';
        const rule = '| ' + Array.from({ length: n }, (_, i) => ({ left: ':---', center: ':---:', right: '---:' }[d.align[i]] || '---')).join(' | ') + ' |';
        return [line(d.rows[0]), rule, ...d.rows.slice(1).map(line)].join('\n');
      }
    }
    throw new Error('No writer for ' + type);
  }
  /* An address nobody changed keeps its own escapes, such as %2520 or %23. */
  const link = (p, raw) => raw && /%2[0-9a-f]/i.test(raw) && !/^[^%]*(%20[^%]*)*$/.test(raw) && safeDecode(raw) === p ? raw : /[\s()<>%]/.test(p) ? encodeURI(p).replace(/\(/g, '%28').replace(/\)/g, '%29') : p;

  /* ---- Edits. Each returns a new file. ---- */
  const asEol = (src, s) => toLF(s).replace(/\n/g, eol(src));
  function replaceBlock(src, b, text) { return src.slice(0, b.start) + asEol(src, text) + src.slice(b.end); }
  /* "---" on the first line would turn everything up to the next "---" into post details, so write that divider as "***". */
  const FM = /^\ufeff?---[ \t]*(?:\r\n?|\n)(?:[\s\S]*?(?:\r\n?|\n))??(?:---|\.\.\.)[ \t]*(?=\r|\n|$)/;
  const guard = (src, out) => FM.test(out) && !FM.test(src) ? out.replace(/^(\ufeff?)---/, '$1***') : out;
  /* What to add so that a code block or comment left open does not swallow the block after it. */
  function closing(src, b) {
    const s = toLF(src.slice(b.start, b.end)), m = /^ {0,3}(`{3,}|~{3,})/.exec(s);
    if (m && (b.type === 'code' || b.type === 'register')) { const last = s.split('\n').slice(1).pop(); return last !== undefined && new RegExp('^ {0,3}' + m[1][0] + '{' + m[1].length + ',}[ \\t]*$').test(last) ? '' : eol(src) + m[1]; }
    return /^\s*<!--/.test(s) && !s.includes('-->') ? ' -->' : '';
  }
  function insertBlock(src, blocks, i, text) { return guard(src, insertRaw(src, blocks, i, text)); }
  function insertRaw(src, blocks, i, text) {
    const E = eol(src), t = asEol(src, text);
    if (blocks[0] && blocks[0].type === 'frontmatter' && i === 0) i = 1;
    if (!blocks.length) return t + E;
    if (i === 0) return src.slice(0, blocks[0].start) + t + E + E + src.slice(blocks[0].start);
    const p = blocks[i - 1], n = blocks[i], gap = src.slice(p.end, n ? n.start : src.length);
    return src.slice(0, p.end) + closing(src, p) + E + E + t + (n && breaks(gap) < 2 ? E + E + src.slice(n.start) : src.slice(p.end));
  }
  function removeBlock(src, blocks, i) { return guard(src, removeRaw(src, blocks, i)); }
  function removeRaw(src, blocks, i) {
    const p = blocks[i - 1], b = blocks[i], n = blocks[i + 1], E = eol(src);
    if (!n) return p ? src.slice(0, p.end) + src.slice(b.end) : src.slice(0, b.start) + src.slice(b.end).replace(/^(\r\n?|\n)/, '');
    if (!p) return src.slice(0, b.start) + src.slice(n.start);
    const gap = src.slice(p.end, b.start);
    return src.slice(0, p.end) + (breaks(gap) < 2 ? E + E : gap) + src.slice(n.start);
  }
  /* The gaps stay where they are and only the blocks change places, so moving back restores the file. */
  function moveBlock(src, blocks, from, to) {
    if (from === to || !blocks[from] || !blocks[to]) return src;
    if (blocks[from].type === 'frontmatter' || blocks[to].type === 'frontmatter') return src;
    const order = blocks.map((_, i) => i); order.splice(to, 0, order.splice(from, 1)[0]);
    const E = eol(src); let out = src.slice(0, blocks[0].start);
    order.forEach((k, i) => {
      out += src.slice(blocks[k].start, blocks[k].end) + (i + 1 < blocks.length ? closing(src, blocks[k]) : '');
      const gap = src.slice(blocks[i].end, i + 1 < blocks.length ? blocks[i + 1].start : src.length);
      out += i + 1 < blocks.length && breaks(gap) < 2 && (order[i] !== i || order[i + 1] !== i + 1) ? E + E : gap;
    });
    return guard(src, out);
  }
  /* A text box only knows "\n". Put its change back into a file that may use "\r\n". */
  function applyLF(src, next) {
    const old = toLF(src); if (old === next) return src;
    let p = 0, max = Math.min(old.length, next.length); while (p < max && old[p] === next[p]) p++;
    let s = 0; while (s < max - p && old[old.length - 1 - s] === next[next.length - 1 - s]) s++;
    if (old === src) return next;
    const map = (n) => { let i = 0; for (let k = 0; k < n; k++) i += src[i] === '\r' && src[i + 1] === '\n' ? 2 : 1; return i; };
    return src.slice(0, map(p)) + next.slice(p, next.length - s).replace(/\n/g, eol(src)) + src.slice(map(old.length - s));
  }

  /* ---- Rendering. The page cleans the result before showing it. ---- */
  function renderBlock(doc, b) {
    if (b.type === 'frontmatter' || !b.tokens) return null;
    return md.renderer.render(b.tokens, md.options, doc.env);
  }
  function renderAll(doc) { return md.renderer.render(doc.tokens, md.options, doc.env); }

  /* ---- Toolbar: works on any text box ---- */
  function format(text, s, e, kind) {
    const sel = text.slice(s, e), put = (r, a, b) => ({ text: text.slice(0, s) + r + text.slice(e), s: s + a, e: s + b });
    const wrap = (m, hint) => {
      if (sel && text.slice(s - m.length, s) === m && text.slice(e, e + m.length) === m) return { text: text.slice(0, s - m.length) + sel + text.slice(e + m.length), s: s - m.length, e: e - m.length };
      if (sel.length > 2 * m.length && sel.startsWith(m) && sel.endsWith(m)) { const x = sel.slice(m.length, -m.length); return put(x, 0, x.length); }
      const x = sel || hint; return put(m + x + m, m.length, m.length + x.length);
    };
    if (kind === 'bold') return wrap('**', 'bold text');
    if (kind === 'italic') return wrap('_', 'italic text');
    if (kind === 'strike') return wrap('~~', 'struck text');
    if (kind === 'code') { if (!sel.includes('\n')) return wrap('`', 'code');
      const a = text.lastIndexOf('\n', s - 1) + 1; let z = text.indexOf('\n', text[e - 1] === '\n' ? e - 1 : e); if (z < 0) z = text.length;
      const body = text.slice(a, z), f = '`'.repeat(Math.max(3, ...(body.match(/`{3,}/g) || []).map((x) => x.length + 1)));
      return { text: text.slice(0, a) + f + '\n' + body + '\n' + f + text.slice(z), s: a + f.length + 1, e: a + f.length + 1 + body.length }; }
    if (kind === 'link') { const x = sel || 'link text'; return put('[' + x + '](url)', x.length + 3, x.length + 6); }
    const a = text.lastIndexOf('\n', s - 1) + 1; let z = text.indexOf('\n', e > s && text[e - 1] === '\n' ? e - 1 : e); if (z < 0) z = text.length;
    const lines = text.slice(a, z).split('\n');
    const kinds = { quote: [/^> ?/, () => '> '], bullets: [/^[-*+] (?!\[[ xX]\] )/, () => '- '], numbers: [/^\d+[.)] /, (i) => i + 1 + '. '], tasks: [/^[-*+] \[[ xX]\] /, () => '- [ ] '] };
    let out;
    if (kind === 'heading') out = lines.map((l) => { const m = /^(#{1,6}) /.exec(l); return !m ? '## ' + l : m[1].length >= 4 ? l.slice(m[0].length) : '#' + l; });
    else {
      const [re, mk] = kinds[kind], on = lines.every((l) => re.test(l)), any = /^(?:> ?|[-*+] \[[ xX]\] |[-*+] |\d+[.)] )/;
      out = lines.map((l, i) => on ? l.replace(re, '') : mk(i) + (kind === 'quote' ? l : l.replace(any, '')));
    }
    const r = out.join('\n');
    return { text: text.slice(0, a) + r + text.slice(z), s: lines.length > 1 ? a : Math.max(a, s + r.length - (z - a)), e: lines.length > 1 ? a + r.length : Math.max(a, e + r.length - (z - a)) };
  }
  /* Enter inside a list continues it; Enter on an empty item ends it. */
  function continueList(text, s) {
    const a = text.lastIndexOf('\n', s - 1) + 1, m = /^([ \t]*)(?:([-*+])( \[[ xX]\])?|(\d+)([.)])|(>)) /.exec(text.slice(a, s));
    if (!m) return null;
    if (!text.slice(a + m[0].length, s).trim()) return { text: text.slice(0, a) + text.slice(s), s: a, e: a };
    const next = '\n' + m[1] + (m[2] ? m[2] + (m[3] ? ' [ ]' : '') : m[4] ? +m[4] + 1 + m[5] : '>') + ' ';
    return { text: text.slice(0, s) + next + text.slice(s), s: s + next.length, e: s + next.length };
  }

  /* ---- Post details: the lines between the two --- at the top. Changing one touches only its own lines. ---- */
  const KEY = /^([A-Za-z_][\w-]*):(?:[ \t]+(.*))?$/, LISTS = ['topics', 'tags', 'series'];
  function postLines(src) {
    const m = FM.exec(src); if (!m) return null; const out = []; let at = 0;
    for (const l of m[0].match(/[^\r\n]*(?:\r\n?|\n|$)/g)) { if (!l) break; const text = l.replace(/[\r\n]+$/, ''), k = at && KEY.exec(text), last = out[out.length - 1]; if (k) out.push({ key: k[1], value: (k[2] || '').trim(), more: [], start: at, end: at + l.length }); else if (last && !last.shut && at + l.length < m[0].length && (/^\s+\S|^- /.test(text))) { last.more.push(text.trim()); last.end = at + l.length; } else if (last && text.trim()) last.shut = true; at += l.length; }
    return { out, close: m[0].search(/(?:---|\.\.\.)[ \t]*$/), end: m[0].length };
  }
  const scalar = (v) => {
    if (v[0] === '"') { const m = /^"(?:[^"\\]|\\.)*"/.exec(v); try { return JSON.parse(m[0]); } catch (e) { return undefined; } }
    if (v[0] === "'") { const m = /^'((?:[^']|'')*)'/.exec(v); return m ? m[1].replace(/''/g, "'") : undefined; }
    return /^[[{|>&*!%@`]/.test(v) ? undefined : v.replace(/(^|\s)#.*$/, '').trim();
  };
  /* null when there are no details. "odd" names the lines written in a way the form cannot edit. */
  function readPost(src) {
    const p = postLines(src); if (!p) return null; const d = { title: '', summary: '', date: '', lastmod: '', topics: [], tags: [], series: [], part: '', board: '', toolchain: '', code: '', draft: false, odd: [] };
    for (const l of p.out) {
      if (!(l.key in d) || l.key === 'odd') continue; let v;
      if (LISTS.includes(l.key)) {
        if (!l.value && l.more.length) v = l.more.map((x) => scalar(x.replace(/^-\s*/, '')));
        else if (/^\[.*\]$/.test(l.value)) v = (l.value.slice(1, -1).match(/"(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^,]+/g) || []).map((x) => x.trim()).filter(Boolean).map(scalar);
        else { const x = scalar(l.value); v = x === undefined ? undefined : x ? [x] : []; }
        if (!v || v.some((x) => x === undefined)) { d.odd.push(l.key); continue; }
      } else { v = l.more.length ? undefined : scalar(l.value); if (v === undefined) { d.odd.push(l.key); continue; } if (l.key === 'draft') v = v === 'true'; if (l.key === 'date' || l.key === 'lastmod') v = v.slice(0, 10); }
      d[l.key] = v;
    }
    return d;
  }
  function setPost(src, key, value) {
    const p = postLines(src); if (!p) return src; const nl = eol(src), old = p.out.find((x) => x.key === key);
    const q = (s) => JSON.stringify(toLF(String(s)).replace(/\n/g, ' ')), empty = Array.isArray(value) ? !value.length : value === '' || value === false;
    const text = empty && key !== 'title' ? '' : key + ': ' + (Array.isArray(value) ? '[' + value.map(q).join(', ') + ']' : key === 'draft' || (key === 'part' && /^\d+$/.test(value)) || ((key === 'date' || key === 'lastmod') && /^\d{4}-\d\d-\d\d$/.test(value)) ? value : q(value)) + nl;
    return old ? src.slice(0, old.start) + text + src.slice(old.end) : src.slice(0, p.close) + text + src.slice(p.close);
  }
  const postEnd = (src) => { const m = FM.exec(src); return m ? m[0].length : 0; };
  /* Adds details to a file without them. The main heading becomes the title, because the site prints the title itself. */
  function addPost(src, date) {
    if (FM.test(src)) return src; const b = parse(src).blocks, h = b[0] && b[0].type === 'heading' && b[0].data.level === 1 ? b[0] : null, bom = src[0] === '\ufeff' ? '\ufeff' : '', nl = eol(src);
    const rest = (h ? removeRaw(src, b, 0) : src).replace(/^\ufeff?[\r\n]*/, '');
    return bom + ['---', 'title: ' + JSON.stringify(h ? h.data.text : ''), 'date: ' + date, '---', '', ''].join(nl) + rest;
  }
  const isPost = (path) => /^content\/posts\/.+/.test(path);
  const postPath = (title) => 'content/posts/' + (slug(title.replace(/[*_`~]/g, '')).replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '') || 'untitled') + '/index.md';

  /* ---- Changes ---- */
  function diffLines(a, b) {
    const A = toLF(a).split('\n'), B = toLF(b).split('\n'), out = [];
    let p = 0; while (p < A.length && p < B.length && A[p] === B[p]) p++;
    let s = 0; while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
    for (let i = 0; i < p; i++) out.push({ t: ' ', a: i + 1, b: i + 1, x: A[i] });
    const X = A.slice(p, A.length - s), Y = B.slice(p, B.length - s), n = X.length, m = Y.length;
    if (n * m > 4e6) { X.forEach((x, i) => out.push({ t: '-', a: p + i + 1, x })); Y.forEach((x, i) => out.push({ t: '+', b: p + i + 1, x })); }
    else {
      const w = m + 1, T = new Uint32Array((n + 1) * w);
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i * w + j] = X[i] === Y[j] ? T[(i + 1) * w + j + 1] + 1 : Math.max(T[(i + 1) * w + j], T[i * w + j + 1]);
      let i = 0, j = 0;
      while (i < n || j < m) {
        if (i < n && j < m && X[i] === Y[j]) { out.push({ t: ' ', a: p + i + 1, b: p + j + 1, x: X[i] }); i++; j++; }
        else if (i < n && (j >= m || T[(i + 1) * w + j] >= T[i * w + j + 1])) { out.push({ t: '-', a: p + i + 1, x: X[i] }); i++; }
        else { out.push({ t: '+', b: p + j + 1, x: Y[j] }); j++; }
      }
    }
    for (let i = 0; i < s; i++) out.push({ t: ' ', a: A.length - s + i + 1, b: B.length - s + i + 1, x: A[A.length - s + i] });
    return out;
  }

  /* ---- Files ---- */
  const MB = 1024 * 1024, IMG = 'png gif jpg jpeg svg'.split(' '), VID = 'mp4 mov webm'.split(' ');
  const OTHER = ('pdf docx pptx xlsx xls xlsm odt fodt ods fods odp fodp odg fodg odf rtf doc txt md copilotmd csv tsv log json jsonc c cs cpp css drawio dmp html htm java js ipynb patch php cpuprofile pdb py sh sql ts tsx xml yaml yml zip gz tgz debug msg eml bmp tif tiff mp3 wav h hpp s ld ino elf hex bin').split(' ');
  const ext = (n) => (/\.([^.]+)$/.exec(n) || ['', ''])[1].toLowerCase();
  function checkFile(name, size) {
    const x = ext(name), img = IMG.includes(x), vid = VID.includes(x);
    if (!img && !vid && !OTHER.includes(x)) return { error: name + ': ' + (x ? '.' + x + ' files are' : 'files without an extension are') + ' not on the allowed list.' };
    const max = img || vid ? 10 : 25;
    if (size > max * MB) return { error: name + ' is ' + (size / MB).toFixed(1) + ' MB. The limit is ' + max + ' MB for ' + (img ? 'images' : vid ? 'videos' : 'files') + '.' };
    return { kind: img ? 'image' : 'file' };
  }
  function safeName(name, taken) {
    let n = name.split(/[\\/]/).pop().normalize('NFC').replace(/[^\p{L}\p{N}._-]+/gu, '-').replace(/^[.-]+/, '').replace(/-+\./g, '.');
    const x = ext(n); let base = (x ? n.slice(0, -x.length - 1) : n).slice(0, 80) || 'file';
    if (/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(base)) base = 'file-' + base;
    const has = new Set(taken.map((t) => t.toLowerCase())); let out, k = 1;
    do { out = base + (k > 1 ? '-' + k : '') + (x ? '.' + x : ''); k++; } while (has.has(out.toLowerCase()));
    return out;
  }
  function links(doc) {
    const out = new Set(), walk = (ts) => ts.forEach((t) => {
      const u = t.type === 'image' ? t.attrGet('src') : t.type === 'link_open' ? t.attrGet('href') : null;
      if (u) out.add(safeDecode(u).replace(/^\.\//, ''));
      if (/^html_/.test(t.type)) for (const m of t.content.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)) out.add(safeDecode(m[1]).replace(/^\.\//, ''));
      if (t.children) walk(t.children);
    });
    walk(doc.tokens); return out;
  }

  const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  function crc32(d) { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(files, when) {
    const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
    const time = when.getHours() << 11 | when.getMinutes() << 5 | when.getSeconds() >> 1, date = Math.max(0, when.getFullYear() - 1980) << 9 | when.getMonth() + 1 << 5 | when.getDate();
    const rec = (size, f) => { const v = new DataView(new ArrayBuffer(size)); f(v); return new Uint8Array(v.buffer); };
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), n = f.data.length;
      const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 4, 0, true); v.setUint16(o + 6, time, true); v.setUint16(o + 8, date, true); v.setUint32(o + 10, crc, true); v.setUint32(o + 14, n, true); v.setUint32(o + 18, n, true); v.setUint16(o + 22, name.length, true); };
      parts.push(rec(30, (v) => { v.setUint32(0, 0x04034b50, true); common(v, 4); }), name, f.data);
      dir.push(rec(46, (v) => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); common(v, 6); v.setUint32(42, at, true); }), name);
      at += 30 + name.length + n;
    }
    const size = dir.reduce((a, x) => a + x.length, 0);
    parts.push(...dir, rec(22, (v) => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true); }));
    const out = new Uint8Array(parts.reduce((a, x) => a + x.length, 0)); let p = 0;
    for (const x of parts) { out.set(x, p); p += x.length; }
    return out;
  }

  /* ---- GitHub ---- */
  function checkPerson(p, others) {
    const n = p.name.trim(), e = p.email.trim(), bad = /[<>\r\n\0]/;
    return { name: !n ? 'Add a name.' : bad.test(n) ? 'Remove <, > and line breaks.' : '', email: !e ? 'Add an email address.' : bad.test(e) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? 'Check this email address.' : others.some((o) => o.email.trim().toLowerCase() === e.toLowerCase()) ? 'This person is already listed.' : '' };
  }
  function commitMessage(c) {
    const t = c.people.map((p) => 'Co-authored-by: ' + p.name.trim() + ' <' + p.email.trim() + '>');
    const body = [toLF(c.description || '').trim(), t.join('\n')].filter(Boolean).join('\n\n');
    return { subject: c.message.trim().replace(/\s+/g, ' '), body, full: c.message.trim().replace(/\s+/g, ' ') + (body ? '\n\n' + body : '') };
  }
  const LIMIT = 6000;
  function checkPath(p) {
    if (!/\.(md|markdown)$/i.test(p)) return 'End the file name with .md';
    if (/^\/|\/\/|(^|\/)\.\.?(\/|$)|[\\?%*:|"<>\0-\x1f]/.test(p)) return 'Use letters, numbers, - and / only';
    return '';
  }
  function handoff(c, text) {
    const base = 'https://github.com/' + c.repo, br = c.branch.split('/').map(encodeURIComponent).join('/');
    const page = base + '/new/' + br + '?filename=' + encodeURIComponent(c.path), full = page + '&value=' + encodeURIComponent(text);
    const fits = encodeURIComponent(full).length <= LIMIT;
    return { fits, url: fits ? full : page, upload: base + '/upload/' + br, edit: base + '/edit/' + br + '/' + c.path.split('/').map(encodeURIComponent).join('/') };
  }

  return { parse, sound, serialize, replaceBlock, insertBlock, removeBlock, moveBlock, applyLF, renderBlock, renderAll, format, continueList, diffLines, checkFile, safeName, links, zip, crc32, checkPerson, commitMessage, checkPath, handoff, parseRegister, readPost, setPost, addPost, postEnd, isPost, postPath, eol, toLF, esc, slug, ALERTS, IMG, ext };
});
