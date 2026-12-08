/* Финальные механики: опросы, дежурства, светлая тема, фокус-таймер со Старом, мини-игра «Лови снежинки». */
(() => {
const TZ = 'Europe/Moscow', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I = n => window.Icon ? Icon(n) : '';
const S = () => window.siteData ? window.siteData() : {}, ME = () => window.siteMe ? window.siteMe() : {}, save = () => window.siteSave && window.siteSave();
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
const addDays = (ds, n) => { const d = new Date(ds + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) };
const human = ds => { const M = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря']; const [, m, d] = ds.split('-').map(Number); return `${d} ${M[m - 1]}` };
const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').trim();
const toast = m => { const el = $('#t_toast'); if (!el) return; el.textContent = m; el.className = 't-toast show'; clearTimeout(toast.t); toast.t = setTimeout(() => el.className = 't-toast', 3200) };

// ---------- styles ----------
const css = document.createElement('style'); css.textContent = `
.poll{margin:0 0 10px}.poll .pq{font-weight:800;font-size:16px;margin:8px 0 10px}
.poll .pk{display:flex;align-items:center;gap:6px;font:600 10px/1 Unbounded,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#8cc4ff}
.popt{position:relative;display:flex;justify-content:space-between;gap:10px;width:100%;margin:6px 0;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-weight:700;text-align:left;overflow:hidden;transition:transform .3s var(--spring),border-color .3s}
.popt:active{transform:scale(.98)}.popt i.fill{position:absolute;inset:0 auto 0 0;background:rgba(90,169,255,.16);transition:width .9s cubic-bezier(.16,1,.3,1);z-index:0}
.popt>span{position:relative;z-index:1}.popt.mine{border-color:rgba(90,169,255,.7)}.popt.mine i.fill{background:rgba(90,169,255,.3)}
.poll .pm{color:var(--soft);font-size:12px;margin-top:6px}
.duty{display:flex;align-items:center;gap:14px}.duty .di{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;flex:none;background:rgba(62,224,143,.14);color:var(--mint);font-size:22px}
.duty b{display:block;font-weight:800;font-size:16px}.duty span{color:var(--soft);font-size:13px}.duty.me .di{background:linear-gradient(145deg,var(--red),var(--red2));color:#fff;animation:hot 1.8s ease-in-out infinite}
.focus{display:grid;grid-template-columns:132px minmax(0,1fr);gap:14px;align-items:center}
.fring{position:relative;width:132px;height:132px}.fring svg.r{width:132px;height:132px;transform:rotate(-90deg)}.fring .fx{position:absolute;inset:20px;border-radius:50%;overflow:hidden}
#fArc{filter:drop-shadow(0 0 5px rgba(255,90,70,.55));transition:stroke .4s}#fTip{fill:#fff;filter:drop-shadow(0 0 6px #ffb26a);opacity:0;transition:opacity .4s}
#fSec{stroke:#ffe2b0;opacity:0;transition:opacity .4s;filter:drop-shadow(0 0 3px rgba(255,210,140,.8))}#fSecT{stroke:rgba(255,255,255,.1);opacity:0;transition:opacity .4s}.focus.run #fSecT,.focus.pz #fSecT{opacity:1}#fSecDot{fill:#fff;opacity:0;transition:opacity .4s;filter:drop-shadow(0 0 3px #fff)}
.focus.run #fSec,.focus.pz #fSec{opacity:1}.focus.run #fSecDot{opacity:1}.focus.brk #fSec{stroke:#b6f5d4;filter:drop-shadow(0 0 3px rgba(62,224,143,.8))}
.focus.run #fTip{animation:fPulse 1.6s ease-in-out infinite}@keyframes fPulse{50%{filter:drop-shadow(0 0 13px #ffb26a) drop-shadow(0 0 4px #fff)}}
.focus.run #fTip,.focus.pz #fTip{opacity:1}.focus.pz #fTip{animation:fBlink 1.2s ease-in-out infinite}.focus.pz #fArc{opacity:.55}
.focus.brk #fArc{stroke:url(#fG2);filter:drop-shadow(0 0 5px rgba(62,224,143,.55))}.focus.brk #fTip{filter:drop-shadow(0 0 6px #3ee08f)}
.focus.low #fArc{animation:fLow 1s ease-in-out infinite}.focus.low #fTip{fill:#ffd0d3;filter:drop-shadow(0 0 8px #ff3b47)}.focus.low .fring b{color:#ff8a92}
@keyframes fBlink{50%{opacity:.25}}@keyframes fLow{50%{filter:drop-shadow(0 0 12px rgba(255,59,71,.95))}}
.fring b{position:absolute;left:0;right:0;bottom:-2px;text-align:center;font:800 18px/1 Unbounded,sans-serif;font-variant-numeric:tabular-nums;text-shadow:0 2px 8px rgba(0,0,0,.6)}
.focus .fm{display:flex;gap:4px;margin:8px 0}.focus .fm button{flex:1;border:1px solid var(--line);background:var(--card2);color:var(--soft);border-radius:10px;padding:7px 4px;font-size:12px;font-weight:700}.focus .fm button.on{background:#fff;color:#111}
.focus .fa{display:flex;gap:6px}.focus .fa .btn{flex:1;padding:11px}.focus .st{color:var(--soft);font-size:13px}
.gameS .pb{padding:0 0 12px!important}#gcv{display:block;width:100%;height:min(66vh,560px);touch-action:none;background:linear-gradient(180deg,#0d1a33,#1b2a47);border-radius:0}
.ghud{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;font-weight:800}.ghud .hs{color:var(--soft);font-weight:700;font-size:13px}
.gover{display:grid;justify-items:center;gap:10px;text-align:center;padding:16px}
.thm{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:var(--card2);border:1px solid var(--line);border-radius:14px;padding:3px}
.thm button{border:0;background:transparent;color:var(--soft);font-weight:700;padding:10px 4px;border-radius:11px;display:inline-flex;align-items:center;justify-content:center;gap:6px}.thm button.on{background:var(--red);color:#fff}
/* ---------- light theme ---------- */
html[data-theme=light]{color-scheme:light;--bg:#f3f3f6;--card:#ffffff;--card2:#f7f7fa;--ink:#16161a;--soft:#6a6a76;--line:rgba(20,20,30,.09)}
html[data-theme=light] body{background:radial-gradient(120% 60% at 100% 0%,rgba(255,59,71,.10),transparent 60%),var(--bg)}
html[data-theme=light] .card{box-shadow:0 10px 30px -22px rgba(20,20,40,.35)}
html[data-theme=light] input,html[data-theme=light] textarea,html[data-theme=light] select,html[data-theme=light] #v-teach input,html[data-theme=light] #v-teach textarea,html[data-theme=light] .t-in,html[data-theme=light] .t-check,html[data-theme=light] .t-seg,html[data-theme=light] .t-mini,html[data-theme=light] .sin{background:#f1f1f5!important;color:var(--ink)}
html[data-theme=light] .tabs{background:rgba(255,255,255,.92)!important;border-color:var(--line)}
html[data-theme=light] .t-save{background:rgba(255,255,255,.95)}html[data-theme=light] .sheet2 .pane{background:#fff}
html[data-theme=light] .tlbar,html[data-theme=light] .xpbar,html[data-theme=light] .hb .bar{background:#ececf1}
html[data-theme=light] .wkc{background:#f4f4f8}html[data-theme=light] .cal .c{background:#f2f2f6}html[data-theme=light] .cal .c.sel{background:#16161a;color:#fff}
html[data-theme=light] .t-chip.on,html[data-theme=light] .chip.on{background:#16161a;color:#fff}
html[data-theme=light] .fi .fic,html[data-theme=light] .ach .ai{background:rgba(20,20,30,.05)}
html[data-theme=light] .prog .fox{background:radial-gradient(circle at 50% 35%,rgba(255,59,71,.18),transparent 70%),#f1f1f5}
html[data-theme=light] #snow{filter:drop-shadow(0 0 1.2px rgba(30,50,90,.55)) drop-shadow(0 0 .6px rgba(30,50,90,.6))}
html[data-theme=light] .ntc p,html[data-theme=light] .t-item p,html[data-theme=light] .fi span,html[data-theme=light] .t-log span{color:#2b2b33}
html[data-theme=light] .sec{color:#3a3a44}html[data-theme=light] .seg button{color:#4a4a55;background:#fff}html[data-theme=light] .seg button.on{color:#fff;background:linear-gradient(145deg,var(--red),var(--red2));border-color:transparent}html[data-theme=light] .tabs button.on{color:var(--red2)}html[data-theme=light] .tabs button{color:#7a7a86}html[data-theme=light] #v-teach .t-role{background:rgba(255,59,71,.12);color:#c81e2c}html[data-theme=light] .t-chip{background:#fff}html[data-theme=light] .streak.cold{background:#fff}html[data-theme=light] .empty,html[data-theme=light] .note{color:#6a6a76}html[data-theme=light] .hbtn{background:#fff}html[data-theme=light] .road .big div,html[data-theme=light] .pst span{background:#f4f4f8}`;
document.head.appendChild(css);

// ---------- theme ----------
const themeMQ = matchMedia('(prefers-color-scheme: light)');
function applyTheme() { const t = ME().theme || 'auto', light = t === 'light' || (t === 'auto' && themeMQ.matches); document.documentElement.dataset.theme = light ? 'light' : 'dark';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = light ? '#f3f3f6' : '#0b0b0d'; $$('#thm button').forEach(b => b.classList.toggle('on', b.dataset.t === t)) }
themeMQ.addEventListener && themeMQ.addEventListener('change', applyTheme);
const ntfCard = $('#ntfBtn') && $('#ntfBtn').closest('.card');
if (ntfCard) { const sec = document.createElement('div'); sec.innerHTML = `<div class="sec">Оформление</div><div class="card"><div class="thm" id="thm"><button data-t="auto">${I('refresh')} Как в системе</button><button data-t="dark">${I('moon')} Тёмная</button><button data-t="light">${I('sun')} Светлая</button></div></div>`;
  ntfCard.after(...sec.children); $('#thm').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; ME().theme = b.dataset.t; save(); applyTheme() } }
applyTheme();

// ---------- polls ----------
const pollWrap = document.createElement('div'); pollWrap.id = 'pollWrap';
const ntc = $('#ntcWrap'); if (ntc) ntc.after(pollWrap);
let RES = {}, resAt = 0;
const sid = () => { try { return localStorage.getItem('starosta_sid') || '' } catch (e) { return '' } };
function activePolls() { const t = today(); return (S().polls || []).filter(p => p.q && (p.opts || []).length >= 2 && (!p.until || p.until >= t)) }
async function loadRes() { const url = S().visitsUrl, P = activePolls(); if (!url || !P.length) return;
  try { const j = await (await fetch(`${url}?a=results&ids=${P.map(p => p.id).join(',')}`)).json(); if (j.ok) { RES = j.res || {}; resAt = Date.now(); renderPolls() } } catch (e) {} }
function renderPolls() { const P = activePolls(), m = ME(); m.votes = m.votes || {}; const url = S().visitsUrl;
  pollWrap.innerHTML = P.map(p => { const my = m.votes[p.id], r = RES[p.id] || {}, tot = Object.values(r).reduce((a, b) => a + b, 0), show = my != null;
    return `<div class="card poll" data-poll="${esc(p.id)}"><div class="pk">${I('list')} опрос класса</div><div class="pq">${esc(p.q)}</div>
      ${p.opts.map((o, i) => { const n = r[i] || 0, pc = tot ? Math.round(n / tot * 100) : 0; return `<button class="popt${my === i ? ' mine' : ''}" data-opt="${i}"${url ? '' : ' disabled'}>${show ? `<i class="fill" style="width:${pc}%"></i>` : ''}<span>${my === i ? I('check') + ' ' : ''}${esc(o)}</span>${show ? `<span>${pc}%</span>` : ''}</button>` }).join('')}
      <div class="pm">${!url ? 'Голосование скоро заработает' : show ? `Проголосовали: ${tot} · можно передумать` : 'Нажми на вариант, чтобы проголосовать'}${p.until ? ' · до ' + human(p.until) : ''}${p.by ? ' · ' + esc(p.by) : ''}</div></div>` }).join('') }
pollWrap.addEventListener('click', async e => { const b = e.target.closest('[data-opt]'); if (!b || b.disabled) return; const card = b.closest('[data-poll]'), id = card.dataset.poll, opt = +b.dataset.opt, m = ME(), url = S().visitsUrl;
  if (!m.name) return toast('Сначала представься в профиле'); const prev = m.votes[id]; m.votes[id] = opt; save();
  RES[id] = RES[id] || {}; if (prev != null) RES[id][prev] = Math.max(0, (RES[id][prev] || 1) - 1); RES[id][opt] = (RES[id][opt] || 0) + 1; renderPolls();
  try { await fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t: 'vote', poll: id, opt, sid: sid(), name: m.name }) }); setTimeout(loadRes, 1500) } catch (x) { toast('Нет связи — голос не отправлен') } });

// ---------- duty (дежурства) ----------
const dutyWrap = document.createElement('div'); dutyWrap.id = 'dutyWrap';
const qa = $('#qa'); if (qa) qa.after(dutyWrap);
function dutyFor(d) { const D = S().duty; if (!D || !(D.names || []).length) return null; if (D.over && D.over[d]) return D.over[d];
  const L = window.siteLessons; if (!L || !L(d).length) return []; const per = Math.max(1, Math.min(4, +D.per || 2)), start = D.start || d;
  let k = 0; if (d >= start) { for (let x = start; x < d; x = addDays(x, 1)) if (L(x).length) k++ } else { for (let x = d; x < start; x = addDays(x, 1)) if (L(x).length) k-- }
  const n = D.names.length, out = []; for (let i = 0; i < Math.min(per, n); i++) out.push(D.names[(((k * per + i) % n) + n) % n]); return out }
function renderDuty() { const t = today(), tm = (() => { let d = addDays(t, 1); for (let i = 0; i < 7 && window.siteLessons && !window.siteLessons(d).length; i++) d = addDays(d, 1); return d })();
  const a = dutyFor(t), b = dutyFor(tm), me = norm(ME().name); if (!a && !b) { dutyWrap.innerHTML = ''; return }
  const mine = (a || []).some(x => norm(x) === me), mineTm = (b || []).some(x => norm(x) === me);
  dutyWrap.innerHTML = `<div class="sec">Дежурство в столовой</div><div class="card duty${mine ? ' me' : ''}"><div class="di">${I(mine ? 'bell' : 'users')}</div><div>${a && a.length ? `<b>${mine ? 'Сегодня ты дежуришь в столовой!' : 'В столовой сегодня: ' + a.map(esc).join(', ')}</b>` : '<b>Сегодня в столовой никто не дежурит</b>'}<span>${mine ? 'С тобой: ' + (a.filter(x => norm(x) !== me).map(esc).join(', ') || 'никого') + ' · ' : ''}${b && b.length ? `${mineTm ? '<b style="display:inline;font-size:13px;color:var(--gold)">В следующий раз — ты</b>' : 'Следующие: ' + b.map(esc).join(', ')} (${human(tm)})` : ''}</span></div></div>`;
  const m = ME(); if (mine && m.dutyCheer !== t && window.Mascot) { m.dutyCheer = t; save(); setTimeout(() => toast('Стар: сегодня ты дежуришь в столовой — не забудь!'), 1800) } }

// ---------- focus timer ----------
const MODES = { '25': [25, 5], '15': [15, 3], '45': [45, 10] };
const hwView = $('#v-hw'); let fT = null;
if (hwView) { const box = document.createElement('div'); box.innerHTML = `<div class="sec">Фокус со Старом</div><div class="card focus" id="focus"><div class="fring"><svg class="r" viewBox="0 0 132 132"><circle cx="66" cy="66" r="60" fill="none" stroke="var(--line)" stroke-width="8"/><circle id="fArc" cx="66" cy="66" r="60" fill="none" stroke="url(#fG)" stroke-width="8" stroke-linecap="round" stroke-dasharray="377" stroke-dashoffset="0"/><circle id="fSecT" cx="66" cy="66" r="51" fill="none" stroke-width="3.5"/><circle id="fSec" cx="66" cy="66" r="51" fill="none" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="320.4" stroke-dashoffset="0"/><circle id="fSecDot" cx="66" cy="117" r="3.2"/><circle id="fTip" cx="66" cy="126" r="5"/><defs><linearGradient id="fG"><stop offset="0" stop-color="#f5c76a"/><stop offset="1" stop-color="#ff3b47"/></linearGradient><linearGradient id="fG2"><stop offset="0" stop-color="#3ee08f"/><stop offset="1" stop-color="#5aa9ff"/></linearGradient></defs></svg><div class="fx" id="fFox"></div><b id="fTime">25:00</b></div>
  <div><div class="st" id="fSt">Убери телефон, включи таймер — Стар посидит рядом</div><div class="fm" id="fMode"><button data-m="15">15/3</button><button data-m="25" class="on">25/5</button><button data-m="45">45/10</button></div>
  <div class="fa"><button class="btn" id="fGo">${I('arrowR')} Старт</button><button class="btn ghost" id="fRe" aria-label="Сброс">${I('refresh')}</button></div><div class="st" id="fCnt" style="margin-top:6px"></div></div></div>`;
  hwView.append(...box.children) }
const F = () => { const m = ME(); m.focus = m.focus || { mode: '25' }; return m.focus };
function beep() { try { const A = new (window.AudioContext || window.webkitAudioContext)(); [0, .18, .36].forEach((t, i) => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = [880, 1175, 1568][i]; g.gain.setValueAtTime(.0001, A.currentTime + t); g.gain.exponentialRampToValueAtTime(.2, A.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, A.currentTime + t + .16); o.connect(g).connect(A.destination); o.start(A.currentTime + t); o.stop(A.currentTime + t + .2) }) } catch (e) {} if (navigator.vibrate) navigator.vibrate([120, 80, 120]) }
// плавное кольцо: дуга перерисовывается каждый кадр, при сбросе/смене фазы — мягко «доливается»
let fShown = 1, fRaf = 0, fLast = 0;
function fProg() { const f = F(), [w, br] = MODES[f.mode], ph = f.phase || 'idle', total = (ph === 'break' ? br : w) * 60e3;
  const left = ph === 'idle' ? total : f.paused ? f.left : f.end - Date.now(); return { f, ph, left, p: Math.max(0, Math.min(1, left / total)) } }
function fArc() { const a = $('#fArc'); if (!a) return false; const { f, ph, left, p } = fProg(), d = p - fShown;
  const now = performance.now(), dt = Math.min(.25, (now - (fLast || now - 16)) / 1000); fLast = now;
  fShown = Math.abs(d) > .004 ? fShown + d * (1 - Math.exp(-dt / .14)) : p; const arc = 377 * fShown, t = fShown * 2 * Math.PI;
  a.style.strokeDashoffset = (377 - arc).toFixed(2); a.style.opacity = fShown < .003 ? 0 : '';
  const tip = $('#fTip'); tip.setAttribute('cx', (66 + 60 * Math.cos(t)).toFixed(2)); tip.setAttribute('cy', (66 + 60 * Math.sin(t)).toFixed(2));
  // внутреннее «секундное» кольцо: за каждую минуту убывает целиком — движение видно сразу
  const sp = ph === 'idle' ? 1 : left <= 0 ? 0 : ((left - 1) % 60e3 + 1) / 60e3, st = sp * 2 * Math.PI;
  $('#fSec').style.strokeDashoffset = (320.4 * (1 - sp)).toFixed(2);
  const sd = $('#fSecDot'); sd.setAttribute('cx', (66 + 51 * Math.cos(st)).toFixed(2)); sd.setAttribute('cy', (66 + 51 * Math.sin(st)).toFixed(2));
  const box = $('#focus'), on = ph !== 'idle'; box.classList.toggle('run', on && !f.paused); box.classList.toggle('pz', on && !!f.paused);
  box.classList.toggle('brk', ph === 'break'); box.classList.toggle('low', ph === 'work' && !f.paused && left < 60e3);
  return (on && !f.paused) || fShown !== p }
function fKick() { if (!fRaf) fLast = 0, fRaf = requestAnimationFrame(function loop() { fRaf = fArc() && !document.hidden ? requestAnimationFrame(loop) : 0 }) }
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#focus')) fKick() });
function fRender() { if (!$('#focus')) return; const f = F(), [w, br] = MODES[f.mode], now = Date.now();
  let phase = f.phase || 'idle', left = phase === 'idle' ? w * 60e3 : f.paused ? f.left : f.end - now;
  if (phase !== 'idle' && !f.paused && left <= 0) { if (phase === 'work') { f.sessions = (f.sessions || 0) + 1; const d = today(); f.day = f.day === d ? f.day : d; f.today = (f.dayKey === d ? f.today || 0 : 0) + 1; f.dayKey = d; f.phase = 'break'; f.end = now + br * 60e3; beep(); toast('Фокус-сессия засчитана! +5 XP, теперь перерыв'); if (window.siteRender) window.siteRender() } else { f.phase = 'idle'; beep(); toast('Перерыв окончен — готов к новой сессии?') } save(); return fRender() }
  const total = (phase === 'break' ? br : w) * 60e3, p = Math.max(0, Math.min(1, left / total)), mm = Math.floor(left / 60e3), ss = Math.floor(left % 60e3 / 1000);
  $('#fTime').textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`; fArc(); fKick();
  const em = phase === 'work' ? (f.paused ? 'wink' : 'focus') : phase === 'break' ? 'love' : 'yay'; if ($('#fFox').dataset.em !== em && window.Mascot) { $('#fFox').dataset.em = em; $('#fFox').innerHTML = Mascot.emote(em) }
  $('#fSt').textContent = phase === 'work' ? (f.paused ? 'Пауза. Стар ждёт' : 'Фокус! Стар следит, чтобы ты не отвлекался') : phase === 'break' ? 'Перерыв — разомнись и попей воды' : 'Убери телефон, включи таймер — Стар посидит рядом';
  $('#fGo').innerHTML = phase === 'idle' ? `${I('arrowR')} Старт` : f.paused ? `${I('arrowR')} Дальше` : `${I('clock')} Пауза`;
  $$('#fMode button').forEach(b => { b.classList.toggle('on', b.dataset.m === f.mode); b.disabled = phase !== 'idle' });
  $('#fCnt').textContent = `Сегодня сессий: ${f.dayKey === today() ? f.today || 0 : 0} · всего: ${f.sessions || 0}` }
if ($('#focus')) {
  $('#fMode').onclick = e => { const b = e.target.closest('[data-m]'); if (!b || b.disabled) return; F().mode = b.dataset.m; save(); fRender() };
  $('#fGo').onclick = () => { const f = F(), [w] = MODES[f.mode]; if (!f.phase || f.phase === 'idle') { f.phase = 'work'; f.end = Date.now() + w * 60e3; f.paused = false } else if (f.paused) { f.paused = false; f.end = Date.now() + f.left } else { f.paused = true; f.left = f.end - Date.now() } save(); fRender() };
  $('#fRe').onclick = () => { const f = F(); f.phase = 'idle'; f.paused = false; save(); fRender() };
  fRender(); fT = setInterval(fRender, 500) }

// ---------- mini game: «Лови снежинки» ----------
let G = null;
function gameSheet() { let d = $('#gameS'); if (d) return d; d = document.createElement('div'); d.className = 'sheet2 gameS'; d.id = 'gameS'; d.hidden = true;
  d.innerHTML = `<div class="pane"><div class="ph"><h3>Лови снежинки</h3><button class="x" data-close aria-label="Закрыть">${I('x')}</button></div><div class="pb"><div class="ghud"><span id="gSc">0</span><span id="gLv"></span><span class="hs" id="gHs"></span></div><canvas id="gcv"></canvas><div class="gover" id="gOv"></div></div></div>`;
  document.body.appendChild(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) stopGame() }); return d }
function stopGame() { if (G) { cancelAnimationFrame(G.raf); G = null } const d = $('#gameS'); if (d) d.hidden = true; document.body.style.overflow = '' }
function startGame() { const d = gameSheet(); d.hidden = false; document.body.style.overflow = 'hidden'; const cv = $('#gcv'), x = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  const W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const best = +(ME().gameBest || 0); $('#gHs').textContent = `рекорд ${best}`; $('#gOv').innerHTML = '';
  const fox = new Image(); fox.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M6 14 L2 0 L18 9Z M42 14 L46 0 L30 9Z" fill="#e8532c"/><path d="M24 6 C38 6 46 16 44 26 L24 44 L4 26 C2 16 10 6 24 6Z" fill="#e8532c"/><path d="M24 22 C16 22 10 30 12 34 L24 44 L36 34 C38 30 32 22 24 22Z" fill="#fffaf3"/><circle cx="17" cy="21" r="3" fill="#2a1712"/><circle cx="31" cy="21" r="3" fill="#2a1712"/><ellipse cx="24" cy="33" rx="3.5" ry="2.5" fill="#2a1712"/></svg>`);
  G = { x: W / 2, tx: W / 2, items: [], score: 0, lives: 3, t: 0, last: performance.now(), spawn: 0, over: false, fx: [] };
  const lv = () => $('#gLv').innerHTML = Array.from({ length: 3 }, (_, i) => `<span style="color:${i < G.lives ? '#ff3b47' : 'rgba(255,255,255,.2)'}">♥</span>`).join(' ');
  lv(); $('#gSc').textContent = '0';
  const move = cx => { const r = cv.getBoundingClientRect(); G.tx = Math.max(24, Math.min(W - 24, cx - r.left)) };
  cv.onpointermove = e => G && move(e.clientX); cv.onpointerdown = e => G && move(e.clientX);
  const key = e => { if (!G) return removeEventListener('keydown', key); if (e.key === 'ArrowLeft') G.tx = Math.max(24, G.tx - 40); if (e.key === 'ArrowRight') G.tx = Math.min(W - 24, G.tx + 40) }; addEventListener('keydown', key);
  const flake = (cx, cy, r, col) => { x.save(); x.translate(cx, cy); x.strokeStyle = col; x.lineWidth = Math.max(1.5, r * .18); x.lineCap = 'round'; for (let k = 0; k < 6; k++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(r, 0); x.moveTo(r * .55, 0); x.lineTo(r * .8, -r * .25); x.moveTo(r * .55, 0); x.lineTo(r * .8, r * .25); x.stroke() } x.restore() };
  const step = now => { if (!G) return; const dt = Math.min(.05, (now - G.last) / 1000); G.last = now; G.t += dt; const speed = 1 + G.t / 25;
    G.x += (G.tx - G.x) * Math.min(1, dt * 14); G.spawn -= dt;
    if (G.spawn <= 0) { const r = Math.random(); G.items.push({ x: 20 + Math.random() * (W - 40), y: -20, v: (90 + Math.random() * 60) * speed, k: r < .1 ? 'gold' : r < .28 ? 'ice' : 'snow', rot: Math.random() * 6 }); G.spawn = Math.max(.28, .8 - G.t / 90) }
    x.clearRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect((i * 97 + G.t * 8 * (i % 3 + 1)) % W, (i * 53 + G.t * 30 * (i % 4 + 1)) % H, 1.5, 1.5) }
    const fy = H - 46;
    for (const it of G.items) { it.y += it.v * dt; it.rot += dt * 2;
      if (it.k === 'ice') { x.fillStyle = '#9fd3ff'; x.beginPath(); x.moveTo(it.x - 8, it.y - 14); x.lineTo(it.x + 8, it.y - 14); x.lineTo(it.x, it.y + 14); x.closePath(); x.fill() }
      else flake(it.x, it.y, it.k === 'gold' ? 13 : 10, it.k === 'gold' ? '#f5c76a' : '#fff');
      if (!it.done && Math.abs(it.y - fy) < 24 && Math.abs(it.x - G.x) < 30) { it.done = true; if (it.k === 'ice') { G.lives--; lv(); if (navigator.vibrate) navigator.vibrate(80) } else { G.score += it.k === 'gold' ? 5 : 1; $('#gSc').textContent = G.score } G.fx.push({ x: it.x, y: fy - 20, t: 0, s: it.k === 'ice' ? '−♥' : it.k === 'gold' ? '+5' : '+1', c: it.k === 'ice' ? '#ff8a92' : it.k === 'gold' ? '#f5c76a' : '#fff' }) } }
    G.items = G.items.filter(it => !it.done && it.y < H + 30);
    for (const f of G.fx) { f.t += dt; x.globalAlpha = Math.max(0, 1 - f.t); x.fillStyle = f.c; x.font = '800 16px Unbounded,sans-serif'; x.textAlign = 'center'; x.fillText(f.s, f.x, f.y - f.t * 40); x.globalAlpha = 1 } G.fx = G.fx.filter(f => f.t < 1);
    x.fillStyle = 'rgba(233,240,251,.9)'; x.fillRect(0, H - 14, W, 14);
    if (fox.complete) x.drawImage(fox, G.x - 26, fy - 22, 52, 52); x.fillStyle = '#d62536'; x.beginPath(); x.ellipse(G.x, fy + 32, 22, 8, 0, 0, 6.3); x.fill();
    if (G.lives <= 0) { const sc = G.score, m = ME(), rec = sc > (+m.gameBest || 0); if (rec) { m.gameBest = sc; save() } G = null;
      $('#gOv').innerHTML = `<div style="width:120px;height:116px">${window.Mascot ? Mascot.emote(rec ? 'proud' : 'wink') : ''}</div><b style="font:800 20px Unbounded,sans-serif">${rec ? 'Новый рекорд: ' + sc + '!' : 'Счёт: ' + sc}</b><span style="color:var(--soft)">Лови белые и золотые снежинки, сосульки — мимо</span><button class="btn" id="gAgain">${I('refresh')} Ещё раз</button>`;
      $('#gAgain').onclick = startGame; return }
    G.raf = requestAnimationFrame(step) };
  G.raf = requestAnimationFrame(step) }
if (qa) { qa.insertAdjacentHTML('beforeend', `<button data-x="focus">${I('clock')}Таймер</button><button data-x="game">${I('snowflake')}Игра</button>`);
  qa.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'game') startGame(); else { window.siteGo && window.siteGo('hw'); setTimeout(() => { const f = $('#focus'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, 350) } }) }

// ---------- hooks ----------
window.Extras = { render() { renderPolls(); renderDuty(); if (Date.now() - resAt > 60e3) loadRes() } };
window.Extras.render();
setInterval(() => { if (!document.hidden) loadRes() }, 90e3);
})();
