// Videoni töliq köriş qoidasi: birinçi körişda faqat körilgan joygaça surilsa böladi, oldinga ötkazib bölmaydi.
// Qism oxirigaça körilgaç, u erkin suriladi. Orqaga qaytiş doim oçiq.
import { t, icon, esc } from './core.js';

// store.get() → { max, done, sec, dur }, store.set({ max, done }); free — çeklovsiz (admin va tanişuv videosi)
export function watchLock({ video, player, store, free = false }) {
  const s = store.get(); let max = Number(s.max ?? s.sec) || 0, done = !!s.done || !!(s.dur && s.sec >= s.dur - 2), last = 0, gate = () => Infinity, hint = null, timer = 0; const offs = [], subs = new Set();
  const locked = () => !free && !done, limit = () => (locked() ? Math.min(max, gate()) : Infinity);
  const add = (ev, f) => { video.addEventListener(ev, f); offs.push(() => video.removeEventListener(ev, f)); };
  const tell = (msg) => { if (!hint) { hint = document.createElement('div'); hint.className = 'pl-hint'; hint.setAttribute('role', 'status'); } hint.innerHTML = `${icon('info', 'ico-sm')}<span>${esc(msg)}</span>`; if (!hint.isConnected) player.append(hint); requestAnimationFrame(() => hint.classList.add('on')); clearTimeout(timer); timer = setTimeout(() => hint.classList.remove('on'), 3600); };
  const save = () => { if (locked()) store.set({ max: Math.round(max * 10) / 10 }); };
  add('seeking', () => { if (!locked() || video.currentTime <= limit() + .4) return; video.currentTime = Math.min(last, limit()); tell(t('video.lockSeek')); });
  add('seeked', () => { if (video.currentTime <= limit() + .5) last = video.currentTime; });
  add('timeupdate', () => { if (video.seeking) return; const n = video.currentTime, d = n - last; if (locked() && !video.paused && d > 0 && d < 1.3 * video.playbackRate + .6) max = Math.max(max, n); if (n <= limit() + .6) last = n; });
  add('ratechange', () => { if (locked() && video.playbackRate > 2) video.playbackRate = 2; });
  add('pause', save);
  add('ended', () => { if (locked() && max >= video.duration - 2.5 && gate() === Infinity) { done = true; store.set({ max: Math.round(video.duration), done: 1 }); subs.forEach(f => f()); } });
  return {
    locked, limit, tell, max: () => max, start: (x) => (locked() ? Math.min(x, limit()) : x),
    setGate(f) { gate = f; }, onDone(f) { subs.add(f); },
    allow(x) { max = Math.max(max, x); }, // savol javobidan keyingi pauza ötkaziladi
    back(x) { if (locked()) { max = Math.min(max, x); save(); } }, // xato javob: öşa joy qaytadan köriladi
    save, off() { save(); offs.forEach(f => f()); clearTimeout(timer); hint && hint.remove(); },
  };
}
