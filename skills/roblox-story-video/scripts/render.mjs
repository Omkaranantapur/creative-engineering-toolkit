// node render.mjs <project> plan | stills 0,1.5,3 | sheet | video [from to]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const [, , proj, mode = 'plan', ...arg] = process.argv, P = path.resolve(proj), KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), B = path.join(P, 'build'); fs.mkdirSync(B, { recursive: true });
const NM = path.join(P, 'node_modules'), { chromium } = createRequire(path.join(P, 'x.js'))('playwright-core');
const mime = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), [, a, ...rest] = u.split('/'), base = { kit: KIT, nm: NM, project: P }[a], f = base && path.normalize(path.join(base, ...rest)); if (!f || !f.startsWith(base) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const root = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers', cand = fs.existsSync(root) ? fs.readdirSync(root).flatMap(d => [`${root}/${d}/chrome-headless-shell-linux64/chrome-headless-shell`, `${root}/${d}/chrome-linux64/chrome`, `${root}/${d}/chrome-linux/chrome`]).filter(f => fs.existsSync(f)) : [];
const b = await chromium.launch({ executablePath: process.env.CHROME || cand[0], args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage(); pg.on('console', m => m.type() === 'error' && console.error('page:', m.text())); await pg.goto(`http://127.0.0.1:${srv.address().port}/kit/scripts/page.html`);
await pg.waitForFunction('window.ok||window.err', null, { timeout: 120000 }); const err = await pg.evaluate('window.err'); if (err) { console.error(err); process.exit(1); }
const V = await pg.evaluate('({fps:V.fps,dur:V.dur,frames:V.frames,shots:V.shots,size:V.size})'); fs.writeFileSync(path.join(B, 'plan.json'), JSON.stringify(V, null, 1));
const grab = async n => Buffer.from((await pg.evaluate(n => grab(n), n)).split(',')[1], 'base64');
if (mode === 'plan') { V.shots.forEach((s, i) => console.log(String(i).padStart(2), s.start.toFixed(2).padStart(7), (s.end - s.start).toFixed(2).padStart(5) + 's', s.cue)); console.log(V.shots.length, 'shots,', V.dur.toFixed(1), 's, average', (V.dur / V.shots.length).toFixed(2), 's per shot'); }
if (mode === 'stills') for (const t of arg[0].split(',')) { const f = path.join(B, `still_${(+t).toFixed(2)}.jpg`); fs.writeFileSync(f, await grab(Math.min(V.frames - 1, Math.round(t * V.fps)))); console.log(f); }
if (mode === 'sheet') { // start, middle and end of every shot
  fs.rmSync(path.join(B, 'sheet'), { recursive: true, force: true }); fs.mkdirSync(path.join(B, 'sheet')); let k = 0;
  for (const s of V.shots) for (const q of [.12, .5, .92]) fs.writeFileSync(path.join(B, 'sheet', String(k++).padStart(4, '0') + '.jpg'), await grab(Math.min(V.frames - 1, Math.round((s.start + (s.end - s.start) * q) * V.fps))));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(B, 'sheet/%04d.jpg'), '-vf', 'scale=216:-1,tile=9x3', path.join(B, 'sheet_%02d.jpg')]); console.log('sheets in', B); }
if (mode === 'video') { // resumable: writes one part per 150 frames, skips parts already done
  const N = 150, dir = path.join(B, 'parts'); fs.mkdirSync(dir, { recursive: true }); const parts = [], t0 = Date.now(); let done = 0; const a = +(arg[0] || 0) * V.fps | 0, z = arg[1] ? Math.min(V.frames, arg[1] * V.fps | 0) : V.frames;
  for (let s = a; s < z; s += N) { const f = path.join(dir, `p${String(s).padStart(6, '0')}.mp4`); parts.push(f); if (fs.existsSync(f)) continue;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'mjpeg', '-framerate', V.fps, '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', f + '.tmp.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let n = s; n < Math.min(z, s + N); n++) { const d = await grab(n); if (!ff.stdin.write(d)) await new Promise(r => ff.stdin.once('drain', r)); done++; } ff.stdin.end(); if (await new Promise(r => ff.on('close', r))) process.exit(1); fs.renameSync(f + '.tmp.mp4', f); console.log(`${s + N}/${z} frames, ${((Date.now() - t0) / done / 1000).toFixed(2)} s per frame`); }
  fs.writeFileSync(path.join(B, 'parts.txt'), parts.map(f => `file '${f}'`).join('\n')); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(B, 'parts.txt'), '-c', 'copy', path.join(B, 'picture.mp4')]); console.log(path.join(B, 'picture.mp4')); }
await b.close(); srv.close();
