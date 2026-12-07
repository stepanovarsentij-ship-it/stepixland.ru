/* Вкладка «Помощь»: тикеты с просьбами о помощи. Кто застрял — создаёт тикет, кто может помочь — берёт его.
   Автор подтверждает «Мне помогли», и помощник попадает в «Лучшие помощники» за 30 дней.
   Данные хранятся на том же сервере Apps Script, что и опросы (data.json → visitsUrl). */
(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I = n => window.Icon ? Icon(n) : '';
const S = () => window.siteData ? window.siteData() : {}, ME = () => window.siteMe ? window.siteMe() : {};
const URL_ = () => S().helpUrl || S().visitsUrl || '';
const toast = m => { const el = $('#t_toast'); if (!el) return alert(m); el.textContent = m; el.className = 't-toast show'; clearTimeout(toast.t); toast.t = setTimeout(() => el.className = 't-toast', 3200) };
function sid() { try { let v = localStorage.getItem('starosta_sid'); if (!v) { v = Array.from(crypto.getRandomValues(new Uint8Array(9)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 16); localStorage.setItem('starosta_sid', v) } return v } catch (e) { return '' } }
const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60e3)); if (m < 1) return 'только что'; if (m < 60) return m + ' мин назад'; const h = Math.round(m / 60); if (h < 24) return h + ' ч назад'; const d = Math.round(h / 24); return d === 1 ? 'вчера' : d + ' дн назад' };

// ---------- styles ----------
const css = document.createElement('style'); css.textContent = `
#tabs.tabs{grid-template-columns:repeat(5,1fr)}#tabs.tabs.t5{grid-template-columns:repeat(6,1fr)}#tabs.tabs.t5 button{font-size:9.5px;letter-spacing:0}
#tabs button .hb{position:absolute;top:7px;left:calc(50% + 6px);min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:var(--red);color:#fff;font:800 10px/17px system-ui,sans-serif;letter-spacing:0;box-shadow:0 0 0 2px var(--bg)}
.hp-intro{display:flex;gap:12px;align-items:flex-start;color:var(--soft);font-size:14px}.hp-intro b{color:var(--ink);display:block;margin-bottom:2px}
.hp-intro .mi{flex:none}
.tk{padding:14px 0;border-bottom:1px solid var(--line)}.tk:first-child{padding-top:2px}.tk:last-child{border:0;padding-bottom:2px}
.tk-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--soft)}
.tk-s{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;background:rgba(90,169,255,.14);color:#8cc4ff;font-weight:800;font-size:12px}
.tk-t{margin:8px 0 10px;font-size:15.5px;line-height:1.4;overflow-wrap:anywhere;white-space:pre-wrap}
.tk-st{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700}
.tk-st.open{color:var(--gold)}.tk-st.taken{color:#8cc4ff}.tk-st.done{color:var(--mint)}
.tk-st svg,.tk-b svg{width:16px;height:16px}
.tk-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.tk-act{display:flex;gap:6px;flex-wrap:wrap}
.tk-b{display:inline-flex;align-items:center;gap:6px;min-height:38px;border-radius:12px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-weight:800;font-size:13.5px;padding:0 14px;transition:transform .3s var(--spring)}
.tk-b:active{transform:scale(.95)}.tk-b.go{border:0;background:linear-gradient(145deg,var(--red),var(--red2));color:#fff;box-shadow:0 6px 18px -6px rgba(255,59,71,.6)}
.tk-b.ok{border:0;background:var(--mint);color:#06240f}
.tk-b[disabled]{opacity:.5}
.tk-note{margin-top:8px;font-size:13px;color:var(--soft);background:rgba(90,169,255,.08);border-radius:12px;padding:8px 10px}
.tk.mine{box-shadow:inset 3px 0 0 var(--red);padding-left:12px;margin-left:-4px}
.hp-top{list-style:none;margin:0;padding:0;counter-reset:t}
.hp-top li{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid var(--line);font-weight:700}.hp-top li:last-child{border:0}
.hp-top li::before{counter-increment:t;content:counter(t);width:28px;height:28px;border-radius:10px;display:grid;place-items:center;background:var(--card2);border:1px solid var(--line);font:800 13px/1 Unbounded,sans-serif;color:var(--soft);flex:none}
.hp-top li:first-child::before{background:linear-gradient(145deg,#f5c76a,#d99a2b);color:#2a1a00;border:0}
.hp-top li span{flex:1;overflow-wrap:anywhere}.hp-top li em{font-style:normal;color:var(--soft);font-size:13px}
.hp-cnt{margin-left:auto;font:700 11px/1 system-ui,sans-serif;letter-spacing:0;color:var(--soft);text-transform:none}
#hpText{min-height:90px}
`; document.head.appendChild(css);

// ---------- view + tab ----------
const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-help';
sec.innerHTML = `<div class="kick">староста //</div><div class="ttl">Помощь</div><div class="slider"></div>
<div class="card hp-intro"><div class="mi">${I('users')}</div><div><b>Застрял — попроси, знаешь — помоги</b>Создай тикет, и тот, кто разбирается, его возьмёт. Когда тебе помогли, нажми «Мне помогли»: помощник попадёт в топ.</div></div>
<div class="seg" id="hpFilter"><button data-f="open" class="on">Ждут помощи</button><button data-f="mine">Мои</button><button data-f="done">Решённые</button></div>
<div class="card" id="hpList"><div class="empty">Загружаю…</div></div>
<div class="sec">Попросить помощь</div>
<div class="card"><form class="f" id="hpForm">
  <div class="lbl">Тикет увидит весь класс, вместе с твоим именем</div>
  <input id="hpSubj" list="subjects" placeholder="Предмет" maxlength="40" required>
  <textarea id="hpText" placeholder="С чем помочь? Например: не понимаю, как решать № 245 по алгебре" maxlength="400" required></textarea>
  <button class="btn" id="hpSend">${I('send')} Создать тикет</button></form></div>
<div class="sec">Лучшие помощники <span class="hp-cnt">за 30 дней</span></div>
<div class="card" id="hpTop"><div class="empty">Пока никто не помогал — стань первым</div></div>`;
($('#v-me') || document.querySelector('.view:last-of-type')).before(sec);

const tab = document.createElement('button'); tab.dataset.v = 'help';
tab.innerHTML = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/></svg>Помощь`;
const meTab = document.querySelector('#tabs button[data-v="me"]'); meTab ? meTab.before(tab) : $('#tabs').appendChild(tab);

// ---------- data ----------
let LIST = [], TOP = [], loaded = false, busy = false, filter = 'open', loadedAt = 0;
async function api(body) {
  const url = URL_(); if (!url) throw new Error('nourl');
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, sid: sid(), name: (ME().name || '').trim() }) });
  return r.json();
}
async function load() {
  if (!URL_()) { render(); return }
  try { const j = await api({ t: 'tk_list' }); if (j && j.ok) { LIST = j.list || []; TOP = j.top || []; loaded = true; loadedAt = Date.now(); render() } else if (!loaded) renderErr() }
  catch (e) { if (!loaded) renderErr() }
}
const ERR = { name: 'Сначала представься в профиле', empty: 'Напиши, с чем нужна помощь', limit: 'У тебя уже 3 открытых тикета — закрой старые', taken: 'Этот тикет уже кто-то взял', own: 'Свой тикет взять нельзя', gone: 'Тикет уже удалён', denied: 'Это действие тебе недоступно', slow: 'Подожди немного перед новым тикетом' };
async function act(t, id, okMsg) {
  if (busy) return; if (!(ME().name || '').trim()) return toast(ERR.name);
  busy = true; render();
  try { const j = await api({ t, id }); if (j && j.ok) toast(okMsg); else toast(ERR[j && j.err] || 'Не получилось, попробуй ещё раз') }
  catch (e) { toast('Нет связи с сервером') }
  busy = false; await load();
}

// ---------- render ----------
function renderErr() { $('#hpList').innerHTML = `<div class="empty">${I('alert')}<b>Не удалось загрузить тикеты</b><span>Проверь интернет. Если не помогает — сервер ещё не обновлён старостой</span></div>` }
function card(k) {
  const st = k.st === 'open' ? `<span class="tk-st open">${I('clock')} ждёт помощи</span>` : k.st === 'taken' ? `<span class="tk-st taken">${I('users')} помогает ${esc(k.taker)}</span>` : `<span class="tk-st done">${I('check')} помог(ла) ${esc(k.taker)}</span>`;
  const b = (t, label, cls = '', ic = '') => `<button class="tk-b ${cls}" data-a="${t}" data-id="${esc(k.id)}"${busy ? ' disabled' : ''}>${ic ? I(ic) : ''}${label}</button>`;
  let acts = '', note = '';
  if (k.st === 'open' && !k.mine) acts = b('tk_take', 'Беру', 'go', 'bolt');
  if (k.st === 'open' && k.mine) acts = b('tk_cancel', 'Уже не нужно', '', 'x');
  if (k.st === 'taken' && k.mine) { acts = b('tk_done', 'Мне помогли', 'ok', 'check') + b('tk_cancel', 'Уже не нужно', '', 'x'); note = `${esc(k.taker)} взял(а) твой тикет — договоритесь в чате класса или на перемене` }
  if (k.st === 'taken' && k.mineT) { acts = b('tk_drop', 'Не смогу', '', 'x'); note = `Ты взял(а) этот тикет. Автор — ${esc(k.by)}: договоритесь в чате класса или на перемене. Когда поможешь, автор отметит это, и тебе засчитается очко помощника` }
  return `<div class="tk${k.mine ? ' mine' : ''}"><div class="tk-h"><span class="tk-s">${esc(k.subj)}</span><span>${k.mine ? 'ты' : esc(k.by)} · ${ago(k.at)}</span></div>
    <div class="tk-t">${esc(k.text)}</div><div class="tk-row">${st}<div class="tk-act">${acts}</div></div>${note ? `<div class="tk-note">${note}</div>` : ''}</div>`;
}
function render() {
  const url = URL_(), box = $('#hpList');
  $$('#hpFilter button').forEach(x => x.classList.toggle('on', x.dataset.f === filter));
  if (!url) { box.innerHTML = `<div class="empty">${I('lock')}<b>Тикеты скоро заработают</b><span>Староста ещё не подключил сервер</span></div>`; badge(); return }
  if (!loaded) return;
  const pick = filter === 'open' ? LIST.filter(k => k.st === 'open' || (k.st === 'taken' && !k.mine && !k.mineT))
    : filter === 'mine' ? LIST.filter(k => (k.mine || k.mineT) && k.st !== 'done') .concat(LIST.filter(k => (k.mine || k.mineT) && k.st === 'done'))
    : LIST.filter(k => k.st === 'done');
  const sorted = filter === 'open' ? pick.sort((a, b) => (a.st === 'open' ? 0 : 1) - (b.st === 'open' ? 0 : 1) || b.at - a.at) : filter === 'done' ? pick.sort((a, b) => b.cl - a.cl) : pick;
  const E = { open: [I('sparkles'), 'Все разобрались', 'Сейчас никто не просит помощи'], mine: [I('inbox'), 'Здесь пусто', 'Тут будут твои тикеты и те, что ты взял(а)'], done: [I('trophy'), 'Пока ничего не решено', 'Помоги кому-нибудь — и попадёшь сюда'] }[filter];
  box.innerHTML = sorted.length ? sorted.map(card).join('') : `<div class="empty">${E[0]}<b>${E[1]}</b><span>${E[2]}</span></div>`;
  const me = (ME().name || '').trim().toLowerCase();
  $('#hpTop').innerHTML = TOP.length ? `<ol class="hp-top">${TOP.map(([n, c]) => `<li><span>${esc(n)}${n.trim().toLowerCase() === me ? ' (ты)' : ''}</span><em>${c} ${c % 10 === 1 && c % 100 !== 11 ? 'раз' : c % 10 >= 2 && c % 10 <= 4 && (c % 100 < 10 || c % 100 >= 20) ? 'раза' : 'раз'}</em></li>`).join('')}</ol>` : '<div class="empty">Пока никто не помогал — стань первым</div>';
  badge();
}
const $$ = s => [...document.querySelectorAll(s)];
function badge() {
  const n = LIST.filter(k => k.st === 'open' && !k.mine).length, mineNew = LIST.some(k => k.st === 'taken' && k.mine);
  let el = tab.querySelector('.hb'); const txt = n > 9 ? '9+' : n ? String(n) : mineNew ? '!' : '';
  if (!txt) { if (el) el.remove(); return } if (!el) { el = document.createElement('i'); el.className = 'hb'; tab.appendChild(el) } el.textContent = txt;
}

// ---------- events ----------
$('#hpFilter').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; render() };
$('#hpList').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, id = b.dataset.id;
  if (a === 'tk_take') act(a, id, 'Тикет твой! Свяжись с автором');
  if (a === 'tk_drop') act(a, id, 'Ты отказался(ась) — тикет снова открыт');
  if (a === 'tk_done') act(a, id, 'Отлично! Помощнику засчитано очко');
  if (a === 'tk_cancel') { if (!b.classList.contains('warn')) { b.classList.add('warn'); b.lastChild.textContent = 'Точно закрыть?'; setTimeout(() => render(), 3000); return } act(a, id, 'Тикет закрыт') } };
$('#hpForm').onsubmit = async e => { e.preventDefault(); if (busy) return;
  if (!(ME().name || '').trim()) return toast(ERR.name); if (!URL_()) return toast('Сервер ещё не подключён');
  const subj = $('#hpSubj').value.trim(), text = $('#hpText').value.trim(); if (!subj || text.length < 3) return toast(ERR.empty);
  busy = true; $('#hpSend').disabled = true;
  try { const j = await api({ t: 'tk_new', subj, text }); if (j && j.ok) { $('#hpText').value = ''; $('#hpSubj').value = ''; filter = 'mine'; toast('Тикет создан — класс его увидит') } else toast(ERR[j && j.err] || 'Не получилось, попробуй ещё раз') }
  catch (x) { toast('Нет связи с сервером') }
  busy = false; $('#hpSend').disabled = false; await load() };
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.v === 'help' && Date.now() - loadedAt > 15e3) load() });
setInterval(() => { if (!document.hidden && (sec.classList.contains('on') || Date.now() - loadedAt > 5 * 60e3)) load() }, 60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - loadedAt > 60e3) load() });
render(); setTimeout(load, 1200);
window.Help = { load };
})();
