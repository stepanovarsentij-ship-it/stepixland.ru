/* Хаб ученика: объявления с отметкой «прочитано», колокольчик с лентой событий, умные уведомления,
   календарь класса (месяц), поиск, быстрые действия, выход из аккаунта. Всё хранится только на этом устройстве. */
(() => {
const TZ = 'Europe/Moscow', $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I = (n, c) => window.Icon ? Icon(n, c) : '';
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MONN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const WD = ['', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const KINDS = { test: ['Контрольная', 'target', 'red'], sam: ['Самостоятельная', 'edit', 'red'], event: ['Мероприятие', 'users', 'gold'], date: ['Важная дата', 'star', 'gold'], remind: ['Напоминание', 'bell', 'blue'] };
const TEST_RE = /контрольн|проверочн|самостоятельн|зач[её]т|диктант|\bтест|экзамен|\bвпр\b/i;
const today = () => { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date())) p[x.type] = x.value; return `${p.year}-${p.month}-${p.day}` };
const addDays = (ds, n) => { const d = new Date(ds + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) };
const wdOf = ds => { const w = new Date(ds + 'T12:00:00Z').getUTCDay(); return w === 0 ? 7 : w };
const human = ds => { const [, m, d] = ds.split('-').map(Number); return `${d} ${MON[m - 1]}` };
const when = iso => { try { return new Date(iso).toLocaleString('ru-RU', { timeZone: TZ, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) } catch (e) { return '' } };
const ago = ms => { const s = (Date.now() - ms) / 1000; return s < 90 ? 'только что' : s < 3600 ? `${Math.round(s / 60)} мин назад` : s < 86400 ? `${Math.round(s / 3600)} ч назад` : when(new Date(ms).toISOString()) };
const S = () => window.siteData ? window.siteData() : {}, ME = () => window.siteMe ? window.siteMe() : {}, save = () => window.siteSave && window.siteSave();
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTest = h => !!(h && (h.test || TEST_RE.test(h.t || '')));
const idTime = id => { const m = /^t([0-9a-z]{7,9})$/.exec(id || ''); if (!m) return 0; const v = parseInt(m[1], 36); return v > 1.6e12 && v < 2.2e12 ? v : 0 };

// ---------- styles ----------
const css = document.createElement('style'); css.textContent = `
.hact{display:flex;gap:6px;align-items:center;margin-left:auto}
.hbtn{position:relative;width:38px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);display:grid;place-items:center;font-size:19px;transition:transform .3s var(--spring),background .3s}
.hbtn:active{transform:scale(.9)}.hbtn .bd{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--red);color:#fff;font:800 10px/18px Manrope,sans-serif;text-align:center;box-shadow:0 0 0 2px var(--bg);animation:bdp .5s var(--spring)}
@keyframes bdp{from{transform:scale(0)}}
.bar-top .date{font-size:12px;text-align:right;line-height:1.3;white-space:nowrap}
@media (max-width:380px){.bar-top .date{display:none}}
.qa{display:flex;gap:8px;overflow-x:auto;margin:14px -16px 4px;padding:2px 16px 6px;scrollbar-width:none}.qa::-webkit-scrollbar{display:none}
.qa button{flex:0 0 auto;display:grid;justify-items:center;gap:6px;width:76px;padding:12px 4px;border-radius:18px;border:1px solid var(--line);background:linear-gradient(180deg,var(--card2),var(--card));color:var(--ink);font-size:11.5px;font-weight:700;transition:transform .3s var(--spring),border-color .3s}
.qa button .ic{width:22px;height:22px;color:var(--red)}.qa button:active{transform:scale(.92)}
@media (hover:hover){.qa button:hover{border-color:rgba(255,59,71,.4);transform:translateY(-2px)}}
.ntc{position:relative;margin:0 0 10px;padding:14px 16px 12px 18px;border-radius:20px;background:linear-gradient(180deg,var(--card2),var(--card));border:1px solid var(--line);cursor:pointer;transition:border-color .3s,transform .3s var(--spring)}
.ntc:active{transform:scale(.985)}
.ntc.imp{background:linear-gradient(135deg,rgba(255,59,71,.24),rgba(255,59,71,.07));border-color:rgba(255,59,71,.45);box-shadow:0 14px 34px -20px var(--red)}
.ntc .nk{display:flex;align-items:center;gap:6px;font:600 10px/1 Unbounded,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#ff8a92}
.ntc .nk .ic{width:14px;height:14px}
.ntc b.nt{display:block;font-weight:800;font-size:16px;margin-top:8px}
.ntc p{margin:6px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;font-weight:600;color:#e6e6ec;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ntc.open p{-webkit-line-clamp:unset;display:block}
.ntc .nm{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;color:var(--soft);font-size:12px}.ntc .nm>span:last-child{white-space:nowrap;flex:none}
.ntc .rd{display:inline-flex;align-items:center;gap:5px;color:var(--mint);font-weight:700}.ntc .rd .ic{width:14px;height:14px}
.ntc .un{position:absolute;top:14px;right:14px;width:9px;height:9px;border-radius:50%;background:var(--red);box-shadow:0 0 0 4px rgba(255,59,71,.18);animation:hot 1.8s ease-in-out infinite}
.btn.out{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:22px;background:transparent;border:1px solid rgba(255,59,71,.45);color:#ff8a92;box-shadow:none}
.btn.out.warn{background:var(--red);color:#fff;border-color:var(--red)}
.ntf{display:flex;align-items:center;gap:12px}.ntf>div{flex:1}.ntf b{display:block;font-weight:800}.ntf span{color:var(--soft);font-size:13px}.ntf .btn{flex:none;width:auto;padding:10px 14px}
.sheet2{position:fixed;inset:0;z-index:42;display:grid;align-items:end;background:rgba(5,5,8,.6);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:mIn .35s var(--ease) both}
.sheet2[hidden]{display:none}
.sheet2 .pane{width:min(640px,100%);margin:0 auto;max-height:88vh;display:flex;flex-direction:column;background:#121216;border:1px solid var(--line);border-bottom:0;border-radius:26px 26px 0 0;box-shadow:0 -30px 60px -20px #000;animation:sIn .6s cubic-bezier(.16,1,.3,1) both}
@media (min-width:760px){.sheet2{align-items:center}.sheet2 .pane{border-radius:26px;border-bottom:1px solid var(--line);max-height:82vh}}
.sheet2 .ph{display:flex;align-items:center;gap:10px;padding:16px 16px 10px}.sheet2 .ph h3{margin:0;flex:1;font:800 18px/1.2 Unbounded,sans-serif}
.sheet2 .ph .x{width:36px;height:36px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);display:grid;place-items:center;font-size:18px}
.sheet2 .pb{overflow-y:auto;padding:4px 16px calc(env(safe-area-inset-bottom) + 18px);overscroll-behavior:contain}
.fi{display:grid;grid-template-columns:38px minmax(0,1fr);gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}.fi:last-child{border:0}
.fi .fic{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-size:19px;background:rgba(255,255,255,.05);color:var(--soft)}
.fi.new .fic{background:rgba(255,59,71,.16);color:#ff8a92}
.fi b{font-weight:800;font-size:14.5px}.fi span{display:block;color:#d7d7de;font-size:14px;margin-top:2px;overflow-wrap:anywhere}.fi small{display:block;color:var(--soft);font-size:12px;margin-top:3px}
.fi .nw{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:7px;background:var(--red);color:#fff;font-size:10px;font-weight:800;vertical-align:2px}
.fe{display:grid;justify-items:center;gap:6px;text-align:center;color:var(--soft);padding:26px 0}.fe .ic{width:40px;height:40px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.cal .h{font-size:11px;color:var(--soft);text-align:center;font-weight:700;padding:4px 0}
.cal .c{position:relative;aspect-ratio:1/1.05;border-radius:12px;border:1px solid transparent;background:#18181d;color:var(--ink);font-weight:700;font-size:14px;display:grid;place-items:center;transition:transform .3s var(--spring),border-color .3s,background .3s}
.cal .c.o{opacity:.25}.cal .c.we{color:var(--soft)}.cal .c.td{border-color:rgba(255,59,71,.6);background:rgba(255,59,71,.12)}.cal .c.sel{background:#fff;color:#111}
.cal .c:active{transform:scale(.9)}
.cal .dots{position:absolute;bottom:5px;left:0;right:0;display:flex;justify-content:center;gap:3px}.cal .dots i{width:5px;height:5px;border-radius:50%}
.d-red{background:var(--red)}.d-gold{background:var(--gold)}.d-blue{background:#5aa9ff}.d-mint{background:var(--mint)}
.cnav{display:flex;align-items:center;gap:8px;margin:0 0 10px}.cnav b{flex:1;text-align:center;font:800 16px/1 Unbounded,sans-serif}
.cnav button{width:38px;height:38px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:18px}
.clg{display:flex;flex-wrap:wrap;gap:12px;color:var(--soft);font-size:12px;margin:10px 2px 4px}.clg i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}
.cday{margin-top:12px;border-top:1px solid var(--line);padding-top:12px}.cday h4{margin:0 0 6px;font:800 14px/1.2 Unbounded,sans-serif}
.sin{display:flex;align-items:center;gap:10px;margin:0 16px 8px;padding:0 14px;border-radius:16px;background:#0f0f12;border:1px solid var(--line)}
.sin .ic{color:var(--soft)}.sin input{flex:1;background:none;border:0;outline:none;color:var(--ink);font:inherit;font-size:16px;padding:14px 0}
.sg{font:800 11px/1 Unbounded,sans-serif;color:var(--soft);letter-spacing:.08em;margin:16px 0 4px}
.fi mark{background:rgba(245,199,106,.3);color:inherit;border-radius:4px;padding:0 2px}
.fi.lnk{cursor:pointer}.fi.lnk:active{opacity:.7}
@media (prefers-reduced-motion:reduce){.ntc .un,.hbtn .bd{animation:none}}`;
document.head.appendChild(css);

// ---------- header buttons, quick actions, sheets ----------
const top = document.querySelector('.bar-top');
const hact = document.createElement('div'); hact.className = 'hact';
hact.innerHTML = `<button class="hbtn" id="hSearch" aria-label="Поиск">${I('search')}</button><button class="hbtn" id="hBell" aria-label="Уведомления">${I('bell')}<span class="bd" id="hBadge" hidden></span></button>`;
top.appendChild(hact);
const qa = document.createElement('div'); qa.className = 'qa'; qa.id = 'qa';
qa.innerHTML = [['tomorrow', 'calendar', 'Завтра'], ['week', 'week', 'Неделя'], ['cal', 'star', 'Календарь'], ['addhw', 'plus', 'Своё ДЗ'], ['search', 'search', 'Поиск'], ['feed', 'bell', 'Лента']].map(([a, ic, t]) => `<button data-qa="${a}">${I(ic)}${t}</button>`).join('');
const heroWrap = document.getElementById('nowCard') && document.getElementById('nowCard').parentElement; if (heroWrap) heroWrap.after(qa);
const ntcWrap = document.createElement('div'); ntcWrap.id = 'ntcWrap';
const oldNotice = document.getElementById('notice'); if (oldNotice) oldNotice.after(ntcWrap);
const mk = (id, title) => { const d = document.createElement('div'); d.className = 'sheet2'; d.id = id; d.hidden = true; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
  d.innerHTML = `<div class="pane"><div class="ph"><h3>${title}</h3><button class="x" data-close aria-label="Закрыть">${I('x')}</button></div><div class="pb"></div></div>`; document.body.appendChild(d);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close(d) }); return d };
const feedS = mk('feedSheet', 'Лента и уведомления'), calS = mk('calSheet', 'Календарь класса'), srchS = mk('srchSheet', 'Поиск');
srchS.querySelector('.pane').insertBefore(Object.assign(document.createElement('label'), { className: 'sin', innerHTML: `${I('search')}<input id="srchIn" type="search" placeholder="ДЗ, объявления, события, предметы" autocomplete="off" enterkeyhint="search">` }), srchS.querySelector('.pb'));
function open(d) { d.hidden = false; document.body.style.overflow = 'hidden' }
function close(d) { d.hidden = true; if (![feedS, calS, srchS].some(x => !x.hidden)) document.body.style.overflow = '' }
addEventListener('keydown', e => { if (e.key === 'Escape') [feedS, calS, srchS].forEach(close) });

// ---------- notices ----------
function notices(s) { const t = today(), L = [...(s.notices || [])]; if (s.notice && s.notice.t && !L.length) L.push({ id: 'n_legacy', t: s.notice.t, until: s.notice.until, at: s.updated });
  return L.filter(n => n.t && (!n.until || t <= n.until)).sort((a, b) => (b.imp ? 1 : 0) - (a.imp ? 1 : 0) || String(b.at || '').localeCompare(String(a.at || ''))) }
const readMap = () => { const m = ME(); m.read = m.read || {}; return m.read };
function renderNotices(s) { const L = notices(s), R = readMap();
  ntcWrap.innerHTML = L.map(n => { const rd = !!R[n.id]; return `<div class="ntc${n.imp ? ' imp' : ''}" data-ntc="${esc(n.id)}">${rd ? '' : '<i class="un" aria-label="не прочитано"></i>'}
    <div class="nk">${I(n.imp ? 'alert' : 'megaphone')} ${n.imp ? 'важно' : 'объявление'}</div>${n.title ? `<b class="nt">${esc(n.title)}</b>` : ''}<p>${esc(n.t)}</p>
    <div class="nm"><span>${esc(n.by && n.by !== '—' ? n.by : 'Классный руководитель')}${n.at ? ' · ' + when(n.at) : ''}</span>${rd ? `<span class="rd">${I('check')} прочитано</span>` : '<span>нажми, чтобы прочитать</span>'}</div></div>` }).join('');
  badge() }
ntcWrap.addEventListener('click', e => { const c = e.target.closest('[data-ntc]'); if (!c) return; c.classList.toggle('open'); const R = readMap(); if (!R[c.dataset.ntc]) { R[c.dataset.ntc] = Date.now(); save(); setTimeout(() => renderNotices(S()), 250) } });

// ---------- feed ----------
function feed(s) { const out = [], t = today(), tm = addDays(t, 1);
  for (const n of notices(s)) out.push({ at: Date.parse(n.at || s.updated || 0) || 0, ic: n.imp ? 'alert' : 'megaphone', b: n.title || (n.imp ? 'Важное объявление' : 'Объявление'), sp: n.t, sm: n.by && n.by !== '—' ? n.by : '', go: 'now' });
  for (const l of (s.log || []).slice(0, 40)) out.push({ at: Date.parse(l.at) || 0, ic: /ДЗ/.test(l.act) ? 'book' : /урок|расписан/.test(l.act) ? 'refresh' : /объявлен/.test(l.act) ? 'megaphone' : /событ|контрольн|напомин|мероприят/.test(l.act) ? 'calendar' : 'history', b: l.by || 'Изменение', sp: l.act, sm: l.role === 'teacher' ? 'учитель' : 'староста', go: /ДЗ/.test(l.act) ? 'hw' : /урок|расписан/.test(l.act) ? 'day' : 'now' });
  if (!(s.log || []).length) for (const h of s.hw || []) { const a = idTime(h.id); if (a && h.d >= t) out.push({ at: a, ic: 'book', b: 'Новое ДЗ: ' + h.s, sp: h.t, sm: 'к ' + human(h.d), go: 'hw' }) }
  for (const e of s.events || []) if (e.d >= t && e.d <= addDays(t, 14)) out.push({ at: Date.parse(e.at || '') || 0, ic: (KINDS[e.kind] || KINDS.event)[1], b: (KINDS[e.kind] || KINDS.event)[0] + ': ' + e.title, sp: (e.note || ''), sm: `${WD[wdOf(e.d)]}, ${human(e.d)}${e.time ? ' в ' + e.time : ''}`, go: 'cal', d: e.d });
  const chT = (s.changes || []).filter(c => c.d === t || c.d === tm);
  if (chT.length) { const days = [...new Set(chT.map(c => c.d))].sort(); for (const d of days) { const L = chT.filter(c => c.d === d); const x = L.filter(c => c.t === 'cancel').length, r = L.filter(c => c.t === 'replace').length, m = L.filter(c => c.t === 'room').length;
    out.push({ at: Date.parse(s.updated || 0) || 0, ic: 'refresh', b: `Изменения ${d === t ? 'сегодня' : 'завтра'}`, sp: [x && `отменено уроков: ${x}`, r && `замен: ${r}`, m && `смена кабинета: ${m}`].filter(Boolean).join(' · '), sm: 'нажми, чтобы открыть расписание', go: 'day', off: d === t ? 0 : 1 }) } }
  return out.sort((a, b) => b.at - a.at) }
function unreadCount() { const s = S(), m = ME(), seen = m.feedSeen || 0, R = readMap();
  return feed(s).filter(f => f.at > seen && f.ic !== 'megaphone' && f.ic !== 'alert').length + notices(s).filter(n => !R[n.id]).length }
function badge() { const n = unreadCount(), b = $('#hBadge'); if (!b) return; b.hidden = !n; b.textContent = n > 9 ? '9+' : n }
function renderFeed() { const s = S(), m = ME(), seen = m.feedSeen || 0, L = feed(s);
  feedS.querySelector('.pb').innerHTML = L.length ? L.map((f, i) => `<div class="fi lnk${f.at > seen ? ' new' : ''}" data-fi="${i}"><div class="fic">${I(f.ic)}</div><div><b>${esc(f.b)}</b>${f.at > seen ? '<span class="nw">новое</span>' : ''}${f.sp ? `<span>${esc(f.sp)}</span>` : ''}<small>${esc(f.sm || '')}${f.at > 1e12 ? (f.sm ? ' · ' : '') + ago(f.at) : ''}</small></div></div>`).join('')
    : `<div class="fe">${I('inbox')}<b>Пока тихо</b><span>Здесь появятся новые ДЗ, замены и объявления</span></div>`;
  feedS.querySelector('.pb').onclick = e => { const it = e.target.closest('[data-fi]'); if (!it) return; const f = L[+it.dataset.fi]; close(feedS);
    if (f.go === 'cal') openCal(f.d); else if (f.go === 'day' && window.siteGoDay) window.siteGoDay(f.off || 0); else if (window.siteGo) window.siteGo(f.go) };
  m.feedSeen = Date.now(); save(); setTimeout(badge, 300) }

// ---------- calendar ----------
let calM = null, calSel = null;
function dayInfo(d, s) { const hw = (window.siteHw ? window.siteHw() : s.hw || []).filter(h => h.d === d), ev = (s.events || []).filter(e => e.d === d);
  const tests = [...hw.filter(isTest).map(h => ({ t: 'Контрольная: ' + h.s, n: h.t })), ...ev.filter(e => e.kind === 'test' || e.kind === 'sam').map(e => ({ t: KINDS[e.kind][0] + ': ' + e.title, n: e.note || '', time: e.time }))];
  return { hw, ev: ev.filter(e => e.kind !== 'test' && e.kind !== 'sam'), tests, ls: window.siteLessons ? window.siteLessons(d) : [], ch: (s.changes || []).some(c => c.d === d) } }
function renderCal() { const s = S(), t = today(); const [y, m] = calM; const first = `${y}-${String(m).padStart(2, '0')}-01`, start = addDays(first, 1 - wdOf(first));
  let h = `<div class="cnav"><button data-cm="-1" aria-label="Предыдущий месяц">‹</button><b>${MONN[m - 1]} ${y}</b><button data-cm="1" aria-label="Следующий месяц">›</button></div><div class="cal">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(x => `<div class="h">${x}</div>`).join('')}`;
  for (let i = 0; i < 42; i++) { const d = addDays(start, i); if (i >= 35 && d.slice(5, 7) !== first.slice(5, 7)) break; const inf = dayInfo(d, s), dots = [];
    if (inf.tests.length) dots.push('d-red'); if (inf.ev.some(e => e.kind !== 'remind')) dots.push('d-gold'); if (inf.ev.some(e => e.kind === 'remind') || inf.ch) dots.push('d-blue'); if (inf.hw.length) dots.push('d-mint');
    h += `<button class="c${d.slice(5, 7) !== first.slice(5, 7) ? ' o' : ''}${wdOf(d) >= 6 ? ' we' : ''}${d === t ? ' td' : ''}${d === calSel ? ' sel' : ''}" data-cd="${d}">${+d.slice(8)}<span class="dots">${dots.map(c => `<i class="${c}"></i>`).join('')}</span></button>` }
  h += `</div><div class="clg"><span><i class="d-red"></i>контрольные</span><span><i class="d-gold"></i>события</span><span><i class="d-blue"></i>напоминания, замены</span><span><i class="d-mint"></i>ДЗ</span></div>`;
  if (calSel) { const inf = dayInfo(calSel, s); const rows = [];
    inf.tests.forEach(x => rows.push(`<div class="fi"><div class="fic" style="color:#ff8a92">${I('target')}</div><div><b>${esc(x.t)}</b>${x.n ? `<span>${esc(x.n)}</span>` : ''}${x.time ? `<small>в ${x.time}</small>` : ''}</div></div>`));
    inf.ev.forEach(e => rows.push(`<div class="fi"><div class="fic">${I((KINDS[e.kind] || KINDS.event)[1])}</div><div><b>${esc((KINDS[e.kind] || KINDS.event)[0])}: ${esc(e.title)}</b>${e.note ? `<span>${esc(e.note)}</span>` : ''}<small>${e.time ? 'в ' + e.time : 'весь день'}${e.remind ? ' · с напоминанием' : ''}</small></div></div>`));
    inf.hw.filter(h => !isTest(h)).forEach(x => rows.push(`<div class="fi lnk" data-go="hw"><div class="fic">${I('book')}</div><div><b>ДЗ: ${esc(x.s)}</b><span>${esc(x.t)}</span></div></div>`));
    if (inf.ls.length) rows.push(`<div class="fi lnk" data-cday="${calSel}"><div class="fic">${I('clock')}</div><div><b>${inf.ls.filter(l => !l.cancel).length} ${inf.ls.length === 1 ? 'урок' : 'уроков'}${inf.ch ? ' · есть изменения' : ''}</b><span>${inf.ls.filter(l => !l.cancel).map(l => esc(l.s)).join(', ')}</span><small>открыть расписание дня</small></div></div>`);
    h += `<div class="cday"><h4>${WD[wdOf(calSel)]}, ${human(calSel)}</h4>${rows.join('') || `<div class="fe" style="padding:12px 0">${I('sun')}<span>Ничего не запланировано</span></div>`}</div>` }
  calS.querySelector('.pb').innerHTML = h }
calS.querySelector('.pb').addEventListener('click', e => { const b = e.target.closest('[data-cm]'); if (b) { let [y, m] = calM; m += +b.dataset.cm; if (m < 1) { m = 12; y-- } if (m > 12) { m = 1; y++ } calM = [y, m]; renderCal(); return }
  const c = e.target.closest('[data-cd]'); if (c) { calSel = c.dataset.cd; renderCal(); return }
  const g = e.target.closest('[data-cday]'); if (g && window.siteGoDay) { close(calS); const t = today(); window.siteGoDay(Math.round((Date.parse(g.dataset.cday) - Date.parse(t)) / 864e5)); return }
  const h = e.target.closest('[data-go]'); if (h && window.siteGo) { close(calS); window.siteGo(h.dataset.go) } }, true);
function openCal(d) { const t = d || today(); calM = [+t.slice(0, 4), +t.slice(5, 7)]; calSel = t; renderCal(); open(calS) }

// ---------- search ----------
const hl = (s, q) => esc(s).replace(new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>');
function search(q) { const s = S(), box = srchS.querySelector('.pb'); q = q.trim(); if (q.length < 2) { box.innerHTML = `<div class="fe">${I('search')}<span>Введите хотя бы 2 буквы — найду задания, объявления, события и уроки</span></div>`; return }
  const ql = q.toLowerCase(), m = x => String(x || '').toLowerCase().includes(ql), G = [];
  const hw = (window.siteHw ? window.siteHw() : s.hw || []).filter(h => m(h.s) || m(h.t)).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 12);
  if (hw.length) G.push(['Домашка', hw.map(h => `<div class="fi lnk" data-sgo="hw"><div class="fic">${I(isTest(h) ? 'target' : 'book')}</div><div><b>${hl(h.s, q)}</b><span>${hl(h.t, q)}</span><small>к ${WD[wdOf(h.d)].toLowerCase()}, ${human(h.d)}${h.done ? ' · сделано' : ''}</small></div></div>`)]);
  const nt = notices(s).filter(n => m(n.t) || m(n.title)); if (nt.length) G.push(['Объявления', nt.map(n => `<div class="fi lnk" data-sgo="now"><div class="fic">${I(n.imp ? 'alert' : 'megaphone')}</div><div><b>${hl(n.title || 'Объявление', q)}</b><span>${hl(n.t, q)}</span></div></div>`)]);
  const ev = (s.events || []).filter(e => m(e.title) || m(e.note)); if (ev.length) G.push(['События', ev.map(e => `<div class="fi lnk" data-scal="${e.d}"><div class="fic">${I((KINDS[e.kind] || KINDS.event)[1])}</div><div><b>${hl(e.title, q)}</b>${e.note ? `<span>${hl(e.note, q)}</span>` : ''}<small>${WD[wdOf(e.d)]}, ${human(e.d)}</small></div></div>`)]);
  const subj = {}; for (const [w, L] of Object.entries(s.week || {})) (L || []).forEach((l, i) => { if (l && l.s && m(l.s)) (subj[l.s] = subj[l.s] || []).push(`${['', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][w]} ${i + 1}-м${l.r ? ' (каб. ' + l.r + ')' : ''}`) });
  if (Object.keys(subj).length) G.push(['Уроки', Object.entries(subj).map(([k, v]) => `<div class="fi lnk" data-sgo="week"><div class="fic">${I('clock')}</div><div><b>${hl(k, q)}</b><span>${v.join(', ')}</span></div></div>`)]);
  const lg = (s.log || []).filter(l => m(l.act) || m(l.by)).slice(0, 8); if (lg.length) G.push(['Изменения', lg.map(l => `<div class="fi"><div class="fic">${I('history')}</div><div><b>${hl(l.by || '', q)}</b><span>${hl(l.act, q)}</span><small>${when(l.at)}</small></div></div>`)]);
  box.innerHTML = G.length ? G.map(([t, L]) => `<div class="sg">${t.toUpperCase()}</div>${L.join('')}`).join('') : `<div class="fe">${I('search')}<b>Ничего не найдено</b><span>Попробуйте другое слово</span></div>` }
$('#srchIn').addEventListener('input', e => search(e.target.value));
srchS.querySelector('.pb').addEventListener('click', e => { const a = e.target.closest('[data-sgo]'), c = e.target.closest('[data-scal]'); if (!a && !c) return; close(srchS);
  if (c) return openCal(c.dataset.scal); if (a.dataset.sgo === 'week') return window.siteGoWeek && window.siteGoWeek(); window.siteGo && window.siteGo(a.dataset.sgo) });
function openSearch() { open(srchS); $('#srchIn').value = ''; search(''); setTimeout(() => $('#srchIn').focus(), 80) }

// ---------- wiring ----------
$('#hSearch').onclick = openSearch;
$('#hBell').onclick = () => { renderFeed(); open(feedS) };
qa.addEventListener('click', e => { const b = e.target.closest('[data-qa]'); if (!b) return; const a = b.dataset.qa;
  if (a === 'tomorrow') window.siteGoDay && window.siteGoDay(1); else if (a === 'week') window.siteGoWeek && window.siteGoWeek(); else if (a === 'cal') openCal();
  else if (a === 'search') openSearch(); else if (a === 'feed') { renderFeed(); open(feedS) }
  else if (a === 'addhw') { window.siteGo && window.siteGo('hw'); setTimeout(() => { const f = document.querySelector('#hwForm input,#hwForm textarea'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); f.focus({ preventScroll: true }) } }, 350) } });

// ---------- smart notifications ----------
let swReg = null;
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').then(r => swReg = r).catch(() => {});
const canNotify = () => 'Notification' in window;
function ntfUI() { const b = $('#ntfBtn'), st = $('#ntfState'); if (!b) return; const m = ME();
  if (!canNotify()) { b.hidden = true; st.textContent = /iPhone|iPad/.test(navigator.userAgent) ? 'На айфоне уведомления работают, если добавить сайт на экран «Домой» (Поделиться → На экран «Домой») и открыть оттуда' : 'Этот браузер не поддерживает уведомления'; return }
  const on = Notification.permission === 'granted' && m.ntf !== false;
  b.hidden = false; b.textContent = Notification.permission === 'denied' ? 'Запрещено' : on ? 'Выключить' : 'Включить'; b.disabled = Notification.permission === 'denied';
  st.textContent = Notification.permission === 'denied' ? 'Уведомления запрещены в настройках браузера для этого сайта' : on ? 'Включены: новые ДЗ, замены на сегодня/завтра и важные объявления' : 'Новые ДЗ, замены и важные объявления — пока сайт открыт или свернут' }
async function notify(title, body) { try { if (!canNotify() || Notification.permission !== 'granted' || ME().ntf === false) return; const o = { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'starosta-' + title };
  if (swReg && swReg.showNotification) await swReg.showNotification(title, o); else new Notification(title, o) } catch (e) {} }
$('#ntfBtn') && ($('#ntfBtn').onclick = async () => { const m = ME(); if (Notification.permission === 'granted' && m.ntf !== false) { m.ntf = false; save(); return ntfUI() }
  const p = await Notification.requestPermission(); m.ntf = p === 'granted'; save(); ntfUI(); if (p === 'granted') notify('Уведомления включены', 'Стар сообщит о новых ДЗ, заменах и важных объявлениях') });
function inToast(msg) { const el = $('#t_toast'); if (!el) return; el.textContent = msg; el.className = 't-toast show'; clearTimeout(inToast.t); inToast.t = setTimeout(() => el.className = 't-toast', 3600) }
function onData(s) { roleBadge(); visit(s); const m = ME(), t = today(), tm = addDays(t, 1);
  const snap = { hw: (s.hw || []).map(h => h.id), nt: notices(s).map(n => n.id + '|' + (n.at || '')), ch: JSON.stringify((s.changes || []).filter(c => c.d === t || c.d === tm)), ev: (s.events || []).map(e => e.id) };
  const old = m.snap; m.snap = snap; save();
  if (old) { const msgs = [];
    const nh = (s.hw || []).filter(h => !old.hw.includes(h.id) && h.d >= t); if (nh.length) msgs.push(['Новое ДЗ' + (nh.length > 1 ? ` (${nh.length})` : ''), nh.map(h => `${h.s}: ${h.t}`).join('\n').slice(0, 180)]);
    if (old.ch !== snap.ch && snap.ch !== '[]') msgs.push(['Изменения в расписании', 'Есть замены или отмены на сегодня/завтра — проверь вкладку «День»']);
    const nn = notices(s).filter(n => !old.nt.includes(n.id + '|' + (n.at || ''))); for (const n of nn) msgs.push([n.imp ? 'Важно: ' + (n.title || 'объявление') : (n.title || 'Новое объявление'), n.t.slice(0, 180)]);
    const ne = (s.events || []).filter(e => !old.ev.includes(e.id) && e.d >= t); if (ne.length) msgs.push(['Новое в календаре класса', ne.map(e => `${(KINDS[e.kind] || KINDS.event)[0]}: ${e.title}, ${human(e.d)}`).join('\n')]);
    if (msgs.length) { inToast(msgs[0][0] + (msgs.length > 1 ? ` и ещё ${msgs.length - 1}` : '')); if (document.hidden) msgs.slice(0, 3).forEach(([a, b]) => notify(a, b)) } }
  renderNotices(s); badge() }
setInterval(() => { if (window.siteReload) window.siteReload() }, 4 * 60e3);

// ---------- журнал входов (только имя, роль, тип устройства и время; ученикам об этом сказано на экране входа) ----------
const dev = () => { const u = navigator.userAgent; return /iPad/.test(u) ? 'iPad' : /iPhone/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'другое' };
function sid() { try { let v = localStorage.getItem('starosta_sid'); if (!v) { v = Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 16); localStorage.setItem('starosta_sid', v) } return v } catch (e) { return 'nosid' } }
function visit(s) { const url = s && s.visitsUrl, m = ME(); if (!url || !/^https:\/\/script\.google\.com\//.test(url) || !m.name) return;
  let last = 0; try { last = +sessionStorage.getItem('starosta_v') || 0 } catch (e) {} if (Date.now() - last < 10 * 60e3) return;
  const r = window.Teacher && Teacher.isOn() ? ({ teacher: 'teacher', admin: 'admin' }[Teacher.role()] || 'starosta') : 'student';
  try { sessionStorage.setItem('starosta_v', Date.now()) } catch (e) {}
  fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ t: 'v', name: m.name, role: r, dev: dev(), sid: sid() }) }).catch(() => {}) }

// ---------- profile: role badge + logout ----------
const lo = $('#logoutBtn');
if (lo) { lo.innerHTML = `${I('logout')} Выйти из аккаунта`;
  lo.onclick = () => { if (!lo.classList.contains('warn')) { lo.classList.add('warn'); lo.innerHTML = `${I('logout')} Точно выйти? Нажми ещё раз`; setTimeout(() => { lo.classList.remove('warn'); lo.innerHTML = `${I('logout')} Выйти из аккаунта` }, 3500); return }
    if (window.siteLogout) window.siteLogout() } }
function roleBadge() { const b = document.querySelector('#v-me .me .badge'); if (!b) return; const r = window.Teacher && Teacher.isOn() ? Teacher.role() : null;
  b.innerHTML = r === 'teacher' ? `${I('edit')} учитель` : r ? `${I('shield')} староста` : '● в классе' }
if (/[?&]bye\b/.test(location.search)) { history.replaceState(null, '', location.pathname); setTimeout(() => inToast('Вы вышли из аккаунта'), 400) }

window.Hub = { onData, renderNotices, openCal, openSearch, badge };
renderNotices(S()); ntfUI(); roleBadge(); badge();
setTimeout(() => { if (S().week && Object.keys(S().week).length) onData(S()) }, 300);
})();
