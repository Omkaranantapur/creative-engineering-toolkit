(() => {
  'use strict';

  const LS_KEY = 'cet-refs-local-v1';
  const TYPES = { video: 'Video', motion: 'Motion graphic', website: 'Website', '3d': '3D / WebGL', image: 'Image / poster', tool: 'Tool / library', other: 'Other' };
  const $ = (s) => document.querySelector(s);

  const state = { repo: [], local: [], q: '', type: '', tags: new Set(), editingId: null, loadError: '' };

  /* ---------- storage (localStorage can throw or be empty) ---------- */
  let memoryStore = null;
  function loadLocal() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return memoryStore || []; }
  }
  function saveLocal() {
    memoryStore = state.local;
    try { localStorage.setItem(LS_KEY, JSON.stringify(state.local)); }
    catch (e) { toast('Could not save in this browser. Use Export JSON to keep your data.'); }
  }

  /* ---------- GitHub sync (optional, needs a fine-grained token) ---------- */
  const GH = { owner: 'Omkaranantapur', repo: 'creative-engineering-toolkit', path: 'docs/data/references.json', branch: 'main' };
  const TOKEN_KEY = 'cet-gh-token-v1';
  function getToken() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); return true; } catch (e) { return false; } }
  function contentsUrl() { return 'https://api.github.com/repos/' + GH.owner + '/' + GH.repo + '/contents/' + GH.path; }
  async function gh(method, url, body) {
    const res = await fetch(url, {
      method,
      headers: { Authorization: 'Bearer ' + getToken(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) { const err = new Error('GitHub ' + res.status); err.status = res.status; throw err; }
    return res.json();
  }
  function decodeB64(b64) { const bin = atob(b64.replace(/\s/g, '')); return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); }
  function encodeB64(text) { const bytes = new TextEncoder().encode(text); let bin = ''; bytes.forEach((b) => { bin += String.fromCharCode(b); }); return btoa(bin); }
  async function ghRead() {
    const j = await gh('GET', contentsUrl() + '?ref=' + encodeURIComponent(GH.branch) + '&_=' + Date.now());
    return { data: JSON.parse(decodeB64(j.content)), sha: j.sha };
  }
  // Applies mutator(refsArray) -> newArray on the latest file and commits it. Retries once on conflict.
  async function ghWrite(mutator, message) {
    for (let attempt = 0; ; attempt++) {
      const { data, sha } = await ghRead();
      const next = { version: 1, references: mutator(Array.isArray(data.references) ? data.references : []) };
      try {
        await gh('PUT', contentsUrl(), { message, content: encodeB64(JSON.stringify(next, null, 2) + '\n'), sha, branch: GH.branch });
        return next.references;
      } catch (e) { if (attempt === 0 && (e.status === 409 || e.status === 422)) continue; throw e; }
    }
  }
  function nextRefId(list) {
    const max = list.reduce((m, r) => { const x = /^ref-(\d+)$/.exec(r.id || ''); return x ? Math.max(m, +x[1]) : m; }, 0);
    return 'ref-' + String(max + 1).padStart(3, '0');
  }
  function repoRecord(r) { const o = exportShape(r); return o; }
  function ghErrorMessage(e) {
    if (e.status === 401) return 'GitHub rejected the token (expired or wrong). Reconnect in Sync.';
    if (e.status === 403 || e.status === 404) return 'Token cannot write to the repository. It needs Contents: read and write on this repo.';
    return 'Could not reach GitHub (' + (e.message || 'network') + ').';
  }
  function syncLabel() { return getToken() ? 'GitHub: connected' : 'Connect GitHub'; }

  /* ---------- helpers ---------- */
  function safeUrl(u) {
    try { const x = new URL(String(u).trim()); return (x.protocol === 'http:' || x.protocol === 'https:') ? x.href : null; }
    catch (e) { return null; }
  }
  function parseClock(str) {
    const parts = String(str).trim().split(':').map(Number);
    if (!parts.length || parts.length > 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) return null;
    return parts.reduce((acc, n) => acc * 60 + n, 0);
  }
  function youtubeInfo(url) {
    try {
      const u = new URL(url);
      const h = u.hostname.replace(/^www\./, '').replace(/^m\./, '');
      let id = null;
      if (h === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
      else if (h === 'youtube.com' || h === 'youtube-nocookie.com') {
        if (u.pathname === '/watch') id = u.searchParams.get('v');
        else { const m = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]{6,})/); if (m) id = m[2]; }
      }
      if (!id || !/^[\w-]{6,}$/.test(id)) return null;
      const tp = u.searchParams.get('t') || u.searchParams.get('start');
      let start = 0;
      if (tp) { const m = tp.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/); if (m) start = (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); }
      return { id, start };
    } catch (e) { return null; }
  }
  function ytLink(id, sec) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(id) + (sec ? '&t=' + sec + 's' : ''); }
  function parseTimestamps(text) {
    return String(text || '').split('\n').map((l) => l.trim()).filter(Boolean).map((line) => {
      const m = line.match(/^(\d{1,2}(?::\d{2}){0,2})\s*[-–:]?\s*(.*)$/);
      if (!m) return { t: '', s: null, note: line };
      return { t: m[1], s: parseClock(m[1]), note: m[2] };
    });
  }
  function tsToText(list) { return (list || []).map((x) => (x.t ? x.t + ' ' : '') + (x.note || '')).join('\n'); }
  function cleanTags(v) {
    const arr = Array.isArray(v) ? v : String(v || '').split(',');
    return [...new Set(arr.map((t) => String(t).trim().toLowerCase().replace(/\s+/g, '-')).filter(Boolean))].slice(0, 12);
  }
  function sanitize(r) {
    const url = safeUrl(r.url);
    if (!url || !r.title) return null;
    const ts = Array.isArray(r.timestamps)
      ? r.timestamps.map((x) => ({ t: String(x.t || ''), s: x.s == null ? parseClock(x.t || '') : x.s, note: String(x.note || '') }))
      : parseTimestamps(r.timestamps);
    return {
      id: r.id ? String(r.id) : '',
      title: String(r.title).slice(0, 120),
      url,
      type: TYPES[r.type] ? r.type : 'other',
      tags: cleanTags(r.tags),
      timestamps: ts,
      copy: String(r.copy || ''),
      avoid: String(r.avoid || ''),
      notes: String(r.notes || ''),
      added: r.added || new Date().toISOString().slice(0, 10)
    };
  }
  function all() { return [...state.local.map((r) => ({ ...r, _local: true })), ...state.repo.map((r) => ({ ...r, _local: false }))]; }
  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v);
    }
    kids.flat().forEach((c) => { if (c != null) n.append(c.nodeType ? c : document.createTextNode(c)); });
    return n;
  }
  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  async function copy(text, okMsg) {
    try { await navigator.clipboard.writeText(text); toast(okMsg); }
    catch (e) {
      const ta = el('textarea', { style: 'position:fixed;opacity:0' }); ta.value = text; document.body.append(ta); ta.select();
      try { document.execCommand('copy'); toast(okMsg); } catch (e2) { toast('Copy failed. Select and copy manually.'); }
      ta.remove();
    }
  }
  function exportShape(r) { const { _local, ...rest } = r; return rest; }

  /* ---------- prompt builder ---------- */
  function buildPrompt(r) {
    const yt = youtubeInfo(r.url);
    const lines = ['Make a video using my creative toolkit.', '',
      'REFERENCE: "' + r.title + '"' + (r.id && !r._local ? ' (' + r.id + ' in my reference library)' : '') + ' ' + r.url];
    if (r.timestamps.length) {
      lines.push('Moments I like:');
      r.timestamps.forEach((x) => lines.push('- ' + (x.t || '') + ' ' + x.note));
    } else if (yt && yt.start) lines.push('Starting around ' + yt.start + 's.');
    if (r.copy) lines.push('Copy the style of: ' + r.copy);
    if (r.avoid) lines.push('Avoid: ' + r.avoid);
    if (r.notes) lines.push('Notes: ' + r.notes);
    lines.push('', 'Recreate the style, pacing and motion only. Do not reuse their logos, footage, music or artwork.',
      '', 'MY VERSION',
      'WHAT: [e.g. 20-second intro]', 'PROJECT TYPE: [personal / work]', 'FORMAT: [16:9 or 9:16], [length], 1080p, 30 fps',
      'EXACT TEXT: [...]', 'COLOURS / FONTS: [...]', 'VOICEOVER: [script or none]', 'ASSETS: [attached files]');
    return lines.join('\n');
  }

  /* ---------- rendering ---------- */
  function visible() {
    const q = state.q.trim().toLowerCase();
    return all().filter((r) => {
      if (state.type && r.type !== state.type) return false;
      for (const t of state.tags) if (!r.tags.includes(t)) return false;
      if (!q) return true;
      const hay = [r.title, r.url, r.copy, r.avoid, r.notes, r.tags.join(' '), r.timestamps.map((x) => x.note).join(' ')].join(' ').toLowerCase();
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
  }
  function renderChips() {
    const items = all();
    const types = [...new Set(items.map((r) => r.type))];
    const tags = [...new Set(items.flatMap((r) => r.tags))].sort();
    const tc = $('#types'); tc.replaceChildren();
    if (types.length) {
      tc.append(chip('All types', !state.type, () => { state.type = ''; render(); }));
      types.forEach((t) => tc.append(chip(TYPES[t], state.type === t, () => { state.type = state.type === t ? '' : t; render(); })));
    }
    const gc = $('#tags'); gc.replaceChildren();
    tags.forEach((t) => gc.append(chip('#' + t, state.tags.has(t), () => { state.tags.has(t) ? state.tags.delete(t) : state.tags.add(t); render(); })));
  }
  function chip(label, pressed, onclick) { return el('button', { class: 'chip', type: 'button', 'aria-pressed': String(pressed), onclick, text: label }); }

  function card(r) {
    const yt = youtubeInfo(r.url);
    const thumb = el('div', { class: 'thumb' });
    if (yt) {
      const img = el('img', { src: 'https://i.ytimg.com/vi/' + encodeURIComponent(yt.id) + '/hqdefault.jpg', alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' });
      img.addEventListener('error', () => { img.remove(); thumb.append(el('span', { class: 'ph', text: r.title.slice(0, 1).toUpperCase() })); });
      thumb.append(img);
    } else thumb.append(el('span', { class: 'ph', text: r.title.slice(0, 1).toUpperCase() }));
    thumb.append(el('span', { class: 'badge', text: TYPES[r.type] }));
    if (r._local) thumb.append(el('span', { class: 'badge local', text: 'Local' }));

    const body = el('div', { class: 'body' });
    body.append(el('h3', null, el('a', { href: r.url, target: '_blank', rel: 'noopener noreferrer', text: r.title })));
    if (r.id && !r._local) body.append(el('div', { class: 'id', text: r.id }));
    if (r.tags.length) body.append(el('div', { class: 'tags' }, r.tags.map((t) => el('span', { class: 'tag', text: '#' + t }))));
    if (r.timestamps.length) {
      body.append(el('ul', { class: 'ts' }, r.timestamps.map((x) => {
        const href = yt && x.s != null ? ytLink(yt.id, x.s) : r.url;
        return el('li', null, x.t ? el('a', { href, target: '_blank', rel: 'noopener noreferrer', text: x.t }) : null, x.note);
      })));
    }
    if (r.copy) body.append(el('div', { class: 'field' }, el('b', { text: 'Copy' }), r.copy));
    if (r.avoid) body.append(el('div', { class: 'field' }, el('b', { text: 'Avoid' }), r.avoid));
    if (r.notes) body.append(el('div', { class: 'field' }, el('b', { text: 'Notes' }), r.notes));

    const row = el('div', { class: 'row' },
      el('button', { class: 'btn small primary', type: 'button', text: 'Copy prompt', onclick: () => copy(buildPrompt(r), 'Prompt copied. Paste it to Claude and fill the brackets.') }),
      el('button', { class: 'btn small', type: 'button', text: 'Copy JSON', onclick: () => { const o = exportShape(r); if (r._local) delete o.id; copy(JSON.stringify(o, null, 2), 'JSON copied. Send it to Claude to save it in the repo.'); } }));
    const connected = !!getToken();
    if (r._local && connected) row.append(el('button', { class: 'btn small', type: 'button', text: 'Sync to GitHub', onclick: () => syncLocal(r) }));
    if (r._local || connected) {
      row.append(el('button', { class: 'btn small', type: 'button', text: 'Edit', onclick: () => openDialog(r) }));
      row.append(el('button', { class: 'btn small danger', type: 'button', text: 'Delete', onclick: () => removeRef(r) }));
    }
    body.append(row);
    return el('article', { class: 'card' }, thumb, body);
  }

  function render() {
    renderChips();
    const list = visible();
    const grid = $('#grid'); grid.replaceChildren(...list.map(card));
    const total = all().length;
    $('#empty').hidden = total !== 0;
    $('#status').textContent = state.loadError || (total === 0 ? '' : list.length + ' of ' + total + ' reference' + (total === 1 ? '' : 's') +
      (state.local.length ? ' · ' + state.local.length + ' local (not yet saved to the repository)' : ''));
  }

  /* ---------- dialog ---------- */
  const dlg = $('#dlg'), form = $('#form');
  function openDialog(r) {
    state.editingId = r ? r.id : null;
    $('#dlg-title').textContent = r ? 'Edit reference' : 'Add reference';
    form.reset();
    if (r) {
      form.url.value = r.url; form.title.value = r.title; form.type.value = r.type; form.tags.value = r.tags.join(', ');
      form.timestamps.value = tsToText(r.timestamps); form.copy.value = r.copy; form.avoid.value = r.avoid; form.notes.value = r.notes;
    }
    dlg.showModal();
  }
  $('#btn-add').addEventListener('click', () => openDialog(null));
  $('#dlg-cancel').addEventListener('click', () => dlg.close());
  async function syncLocal(r) {
    try {
      let newId = '';
      const list = await ghWrite((refs) => { newId = nextRefId(refs); return [...refs, { ...repoRecord(r), id: newId }]; }, 'Add reference: ' + r.title);
      state.repo = list.map(sanitize).filter(Boolean).map((x, i) => ({ ...x, id: list[i].id }));
      state.local = state.local.filter((x) => x.id !== r.id); saveLocal(); render(); toast('Saved to GitHub as ' + newId + '.');
    } catch (e) { toast(ghErrorMessage(e)); }
  }
  async function removeRef(r) {
    if (!confirm('Delete "' + r.title + '"' + (r._local ? ' from this browser?' : ' from GitHub? This commits the removal.'))) return;
    if (r._local) { state.local = state.local.filter((x) => x.id !== r.id); saveLocal(); render(); return; }
    try {
      const list = await ghWrite((refs) => refs.filter((x) => x.id !== r.id), 'Remove reference: ' + r.title);
      state.repo = list.map((x) => ({ ...sanitize(x), id: x.id })); render(); toast('Deleted from GitHub.');
    } catch (e) { toast(ghErrorMessage(e)); }
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rec = sanitize({
      url: form.url.value, title: form.title.value, type: form.type.value, tags: form.tags.value,
      timestamps: form.timestamps.value, copy: form.copy.value, avoid: form.avoid.value, notes: form.notes.value
    });
    if (!rec) { toast('Enter a valid http(s) link and a title.'); return; }
    const editingLocal = state.editingId && state.local.some((x) => x.id === state.editingId);
    const editingRepo = state.editingId && !editingLocal;
    const submitBtn = form.querySelector('button[type=submit]');
    if (editingLocal) {
      const i = state.local.findIndex((x) => x.id === state.editingId);
      state.local[i] = { ...state.local[i], ...rec, id: state.editingId };
      saveLocal(); dlg.close(); render(); toast('Updated in this browser.'); return;
    }
    if (getToken()) {
      submitBtn.disabled = true; submitBtn.textContent = 'Saving to GitHub…';
      try {
        let savedId = state.editingId || '';
        const list = await ghWrite((refs) => {
          if (editingRepo) return refs.map((x) => (x.id === state.editingId ? { ...rec, id: state.editingId, added: x.added || rec.added } : x));
          savedId = nextRefId(refs); return [...refs, { ...rec, id: savedId }];
        }, (editingRepo ? 'Update reference: ' : 'Add reference: ') + rec.title);
        state.repo = list.map((x) => ({ ...sanitize(x), id: x.id }));
        dlg.close(); render(); toast('Saved to GitHub as ' + savedId + '. It is stored permanently.');
      } catch (err) {
        if (!editingRepo) { rec.id = 'local-' + Date.now().toString(36); state.local.unshift(rec); saveLocal(); dlg.close(); render(); toast(ghErrorMessage(err) + ' Kept locally for now.'); }
        else toast(ghErrorMessage(err));
      } finally { submitBtn.disabled = false; submitBtn.textContent = 'Save'; }
      return;
    }
    rec.id = 'local-' + Date.now().toString(36);
    state.local.unshift(rec);
    saveLocal(); dlg.close(); render(); toast('Saved in this browser only. Connect GitHub (Sync) to store permanently.');
  });

  /* ---------- sync dialog ---------- */
  const sdlg = $('#dlg-sync');
  function refreshSyncUi() {
    $('#btn-sync').textContent = syncLabel();
    $('#btn-sync').classList.toggle('connected', !!getToken());
    $('#sync-state').textContent = getToken() ? 'Connected. New references are saved straight to GitHub.' : 'Not connected. References are only kept in this browser.';
    $('#sync-disconnect').hidden = !getToken();
  }
  $('#btn-sync').addEventListener('click', () => { refreshSyncUi(); sdlg.showModal(); });
  $('#sync-close').addEventListener('click', () => sdlg.close());
  $('#sync-disconnect').addEventListener('click', () => { setToken(''); refreshSyncUi(); render(); toast('Disconnected. Token removed from this browser.'); });
  $('#sync-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = $('#sync-token'); const t = input.value.trim(); if (!t) return;
    setToken(t); input.value = '';
    try { const { data } = await ghRead(); state.repo = (data.references || []).map((x) => ({ ...sanitize(x), id: x.id })).filter((x) => x.url); refreshSyncUi(); render(); toast('Connected. Test write happens when you save your next reference.'); }
    catch (err) { setToken(''); refreshSyncUi(); toast(ghErrorMessage(err)); }
  });

  /* ---------- export / import ---------- */
  $('#btn-export').addEventListener('click', () => {
    const data = JSON.stringify({ version: 1, references: all().map(exportShape) }, null, 2);
    const a = el('a', { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: 'references-export.json' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $('#file-import').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      const arr = Array.isArray(j) ? j : j.references;
      if (!Array.isArray(arr)) throw new Error('bad shape');
      let n = 0;
      arr.forEach((r) => {
        const rec = sanitize(r); if (!rec) return;
        if (all().some((x) => x.url === rec.url && x.title === rec.title)) return;
        rec.id = 'local-' + Date.now().toString(36) + n++; state.local.unshift(rec);
      });
      saveLocal(); render(); toast('Imported ' + n + ' reference' + (n === 1 ? '' : 's') + '.');
    } catch (err) { toast('That file is not a valid references JSON.'); }
  });

  $('#q').addEventListener('input', (e) => { state.q = e.target.value; render(); });

  /* ---------- boot ---------- */
  async function boot() {
    state.local = loadLocal().map((r) => sanitize(r) && { ...sanitize(r), id: r.id || 'local-' + Math.random().toString(36).slice(2) }).filter(Boolean);
    refreshSyncUi();
    try {
      let j;
      if (getToken()) { try { j = (await ghRead()).data; } catch (e) { j = null; } }
      if (!j) {
        const res = await fetch('data/references.json?_=' + Date.now(), { cache: 'no-store' });
        if (!res.ok) throw new Error(res.status);
        j = await res.json();
      }
      state.repo = (j.references || []).map(sanitize).filter(Boolean).map((r, i) => ({ ...r, id: r.id || 'ref-' + String(i + 1).padStart(3, '0') }));
    } catch (e) {
      state.loadError = 'Could not load saved references (open this page through its web address, not as a file).';
    }
    render();
  }
  boot();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
