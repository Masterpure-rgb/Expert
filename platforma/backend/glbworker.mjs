// Yuklangan .glb ni alohida oqimda tekşiradi: katta yoki buzuq fayl saytni töxtatib qöymasin
import { parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs';
import { parseGlb, analyze, checkProject, pub } from '../assets/js/glb.js';
try {
  const g = parseGlb(workerData.buf), m = analyze(g);
  const ref = workerData.k === 4 ? JSON.parse(fs.readFileSync(new URL('./ref-byust.json', import.meta.url), 'utf8')) : null;
  parentPort.postMessage({ ok: true, checks: checkProject(workerData.k, m, ref), m: pub(m) });
} catch (e) { parentPort.postMessage({ ok: false, code: e.code || 'json', extra: e.extra }); }
