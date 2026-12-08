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
#hpText{min-height:90px}#svText{min-height:120px}
.rxi{width:100%;height:100%;overflow:visible;display:block}
.rxi .rx-sp{transform-box:fill-box;transform-origin:center;animation:rxSp 1.8s ease-in-out infinite}@keyframes rxSp{0%,100%{transform:scale(.35);opacity:.2}50%{transform:scale(1);opacity:1}}
.rxi .rx-bob{animation:rxBob 2.4s ease-in-out infinite}@keyframes rxBob{50%{transform:translateY(-2px)}}
.rxi .rx-beat{transform-box:fill-box;transform-origin:center;animation:rxBeat 1.3s ease-in-out infinite}@keyframes rxBeat{0%,60%,100%{transform:scale(1)}20%{transform:scale(1.08)}40%{transform:scale(.97)}}
.rxi .rx-zap{transform-box:fill-box;transform-origin:center;animation:rxZap 2.2s ease-in-out infinite}@keyframes rxZap{0%,80%,100%{transform:none;filter:none}84%{transform:translateX(-1.5px) rotate(-4deg);filter:brightness(1.4)}90%{transform:translateX(1.5px) rotate(3deg)}}
.rxi .rx-dash{animation:rxDash 1.1s linear infinite}@keyframes rxDash{0%{transform:translateX(4px);opacity:0}40%{opacity:1}100%{transform:translateX(-6px);opacity:0}}
.rxi .rx-spin{transform-box:fill-box;transform-origin:center;animation:rxSpin 6s ease-in-out infinite}@keyframes rxSpin{50%{transform:rotate(25deg)}}
@media (prefers-reduced-motion:reduce){.rxi *{animation:none!important}}
.rx-pick{margin-top:10px;padding:12px;border-radius:16px;background:rgba(62,224,143,.07);border:1px solid rgba(62,224,143,.25)}
.rx-pick>b{display:block;font-size:14px;margin-bottom:10px}
.rx-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.rx-o{display:grid;justify-items:center;gap:6px;padding:10px 2px 8px;border-radius:14px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font:700 10.5px/1.15 system-ui,sans-serif;text-align:center;animation:rxIn .5s var(--spring) both;transition:transform .25s var(--spring),border-color .2s}
.rx-o i{width:44px;height:44px;display:block}.rx-o:hover,.rx-o:focus-visible{transform:translateY(-3px);border-color:rgba(245,199,106,.6)}
.rx-o.pick{animation:rxChosen .6s var(--spring) forwards;border-color:var(--gold);background:rgba(245,199,106,.16)}
@keyframes rxIn{from{opacity:0;transform:translateY(10px) scale(.8)}to{opacity:1;transform:none}}@keyframes rxChosen{0%{opacity:1;transform:scale(1)}40%{transform:scale(1.18) rotate(-4deg)}100%{opacity:1;transform:scale(1.06)}}
.rx-more{display:flex;justify-content:space-between;margin-top:10px}.rx-more button{background:none;border:0;color:var(--soft);font-size:13px;font-weight:700;padding:4px 2px;text-decoration:underline;text-underline-offset:3px}
.tk-rx{display:inline-flex;align-items:center;gap:6px;margin-left:8px;padding:2px 10px 2px 3px;border-radius:999px;background:rgba(245,199,106,.1);border:1px solid rgba(245,199,106,.3);font-size:12px;font-weight:800;color:var(--gold);vertical-align:middle}
.tk-rx i{width:26px;height:26px;display:block}
.hp-bd{display:inline-block;width:19px;height:19px;vertical-align:-4px;margin-left:3px;filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))}.hp-bd svg{width:100%;height:100%;display:block}
.hp-bds{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:4px}.hp-bds small{display:inline-flex;align-items:center;gap:4px;color:var(--soft);font-size:11.5px;font-weight:700}.hp-bds .hp-bd{margin:0}
.hp-top li .nm{flex:1;min-width:0}.hp-top li .nm>span{overflow-wrap:anywhere}
.hp-top .mrx{display:flex;gap:3px;margin-top:5px}.hp-top .mrx i{display:inline-flex;align-items:center;gap:2px;font:800 11px/1 system-ui,sans-serif;font-style:normal;color:var(--soft)}.hp-top .mrx i span{width:20px;height:20px;display:block}
.sv-day{position:relative;overflow:hidden;border:1px solid rgba(245,199,106,.45)!important;background:linear-gradient(160deg,rgba(245,199,106,.13),rgba(255,59,71,.06) 60%,transparent),var(--card)!important}
.sv-day::after{content:'';position:absolute;right:-30px;top:-30px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle,rgba(245,199,106,.3),transparent 70%);pointer-events:none}
.sv-k{display:flex;align-items:center;gap:8px;font:800 11px/1 Unbounded,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--gold)}.sv-k i{width:30px;height:30px;display:block}
.sv-task{font:800 19px/1.25 Unbounded,sans-serif;margin:10px 0 6px;overflow-wrap:anywhere}
.sv-t{font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}.sv-t.cut{max-height:7.5em;overflow:hidden;-webkit-mask:linear-gradient(#000 60%,transparent)}
.sv-more{background:none;border:0;color:var(--gold);font-weight:800;font-size:13px;padding:6px 0 0}
.sv-f{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:12px;font-size:12.5px;color:var(--soft)}
.sv-v{display:inline-flex;align-items:center;gap:7px;min-height:38px;border-radius:12px;border:1px solid var(--line);background:var(--card2);color:var(--ink);font-weight:800;font-size:13.5px;padding:0 12px 0 6px;transition:transform .3s var(--spring)}
.sv-v i{width:26px;height:26px;display:block}.sv-v.on{border-color:rgba(255,59,71,.6);background:rgba(255,59,71,.14);color:#ffb3b8}.sv-v:active{transform:scale(.94)}.sv-v[disabled]{opacity:.55}
.sv{padding:14px 0;border-bottom:1px solid var(--line)}.sv:first-child{padding-top:2px}.sv:last-child{border:0;padding-bottom:2px}.sv .sv-task{font-size:15px;margin:6px 0 4px}
#svForm[hidden]{display:none}
`; document.head.appendChild(css);

// ---------- view + tab ----------
const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-help';
sec.innerHTML = `<div class="kick">староста //</div><div class="ttl">Помощь</div><div class="slider"></div>
<div class="card hp-intro"><div class="mi">${I('users')}</div><div><b>Застрял — попроси, знаешь — помоги</b>Создай тикет, и тот, кто разбирается, его возьмёт. Когда тебе помогли, нажми «Мне помогли» и поставь помощнику реакцию: он получит очко, а за 3 помощи по одному предмету — значок.</div></div>
<div class="seg" id="hpFilter"><button data-f="open" class="on">Ждут помощи</button><button data-f="mine">Мои</button><button data-f="done">Решённые</button></div>
<div class="card" id="hpList"><div class="empty">Загружаю…</div></div>
<div class="sec">Задача дня <span class="hp-cnt">разборы из ДЗ</span></div>
<div class="card sv-day" id="svDay"><div class="empty">Загружаю…</div></div>
<div class="card" id="svList" hidden></div>
<div class="card" id="svForm" hidden><form class="f" id="svF">
  <div class="lbl">Разбери сложную задачу из ДЗ — за каждое «Помогло» получишь очко помощника</div>
  <input id="svSubj" list="subjects" placeholder="Предмет" maxlength="40" required>
  <input id="svTask" placeholder="Какая задача? Например: № 512 или упр. 34" maxlength="120" required>
  <textarea id="svText" placeholder="Объясни решение по шагам: что дано, что делаем и почему" maxlength="1200" required></textarea>
  <button class="btn" id="svSend">${I('send')} Опубликовать разбор</button></form></div>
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
let LIST = [], TOP = [], BADGES = {}, SV = [], loaded = false, busy = false, filter = 'open', loadedAt = 0, pickFor = '', svOpen = {};
const ART = () => window.HelpArt || { rx: () => '', RX: [], badge: () => '', title: s => s };
const badges = n => (BADGES[n] || []).map(([s, c]) => ART().badge(s, c)).join('');
async function api(body) {
  const url = URL_(); if (!url) throw new Error('nourl');
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, sid: sid(), name: (ME().name || '').trim() }) });
  return r.json();
}
async function load() {
  if (!URL_()) { render(); return }
  try { const j = await api({ t: 'tk_list' }); if (j && j.ok) { LIST = j.list || []; TOP = j.top || []; BADGES = j.badges || {}; SV = j.sv || []; loaded = true; loadedAt = Date.now(); render() } else if (!loaded) renderErr() }
  catch (e) { if (!loaded) renderErr() }
}
const ERR = { name: 'Сначала представься в профиле', empty: 'Напиши, с чем нужна помощь', limit: 'У тебя уже 3 открытых тикета — закрой старые', taken: 'Этот тикет уже кто-то взял', own: 'Свой тикет взять нельзя', gone: 'Тикет уже удалён', denied: 'Это действие тебе недоступно', slow: 'Подожди немного перед новым тикетом' };
const ERRSV = { empty: 'Укажи предмет, задачу и объяснение (от 10 символов)', limit: 'Не больше 3 разборов в сутки', slow: 'Подожди полминуты перед новым разбором', own: 'Свой разбор оценить нельзя', gone: 'Разбор уже удалён' };
async function act(t, id, okMsg, extra = {}) {
  if (busy) return; if (!(ME().name || '').trim()) return toast(ERR.name);
  busy = true; render();
  const E = /^tk_sv_/.test(t) ? { ...ERR, ...ERRSV } : ERR;
  try { const j = await api({ t, id, ...extra }); if (j && j.ok) { if (okMsg) toast(typeof okMsg === 'function' ? okMsg(j) : okMsg) } else toast(E[j && j.err] || 'Не получилось, попробуй ещё раз') }
  catch (e) { toast('Нет связи с сервером') }
  busy = false; await load();
}

// ---------- render ----------
function renderErr() { $('#hpList').innerHTML = `<div class="empty">${I('alert')}<b>Не удалось загрузить тикеты</b><span>Проверь интернет. Если не помогает — сервер ещё не обновлён старостой</span></div>` }
function card(k) {
  const rxName = k.rx && (ART().RX.find(r => r[0] === k.rx) || [])[1];
  const st = k.st === 'open' ? `<span class="tk-st open">${I('clock')} ждёт помощи</span>` : k.st === 'taken' ? `<span class="tk-st taken">${I('users')} помогает ${esc(k.taker)}${badges(k.taker)}</span>`
    : `<span class="tk-st done">${I('check')} помог(ла) ${esc(k.taker)}${badges(k.taker)}${rxName ? `<span class="tk-rx"><i>${ART().rx(k.rx)}</i>${esc(rxName)}</span>` : ''}</span>`;
  const b = (t, label, cls = '', ic = '') => `<button class="tk-b ${cls}" data-a="${t}" data-id="${esc(k.id)}"${busy ? ' disabled' : ''}>${ic ? I(ic) : ''}${label}</button>`;
  let acts = '', note = '';
  if (k.st === 'open' && !k.mine) acts = b('tk_take', 'Беру', 'go', 'bolt');
  if (k.st === 'open' && k.mine) acts = b('tk_cancel', 'Уже не нужно', '', 'x');
  if (k.st === 'taken' && k.mine) { acts = b('tk_done', 'Мне помогли', 'ok', 'check') + b('tk_cancel', 'Уже не нужно', '', 'x'); note = `${esc(k.taker)} взял(а) твой тикет — договоритесь в чате класса или на перемене` }
  if (k.st === 'taken' && k.mineT) { acts = b('tk_drop', 'Не смогу', '', 'x'); note = `Ты взял(а) этот тикет. Автор — ${esc(k.by)}: договоритесь в чате класса или на перемене. Когда поможешь, автор отметит это, и тебе засчитается очко помощника` }
  const pick = k.st === 'taken' && k.mine && pickFor === k.id;
  if (pick) { acts = ''; note = '' }
  const picker = pick ? `<div class="rx-pick"><b>Как помог(ла) ${esc(k.taker)}? Выбери реакцию</b><div class="rx-grid">${ART().RX.map(([key, label], i) =>
    `<button class="rx-o" data-rx="${key}" data-id="${esc(k.id)}" style="animation-delay:${i * .06}s"${busy ? ' disabled' : ''}><i>${ART().rx(key)}</i>${esc(label)}</button>`).join('')}</div>
    <div class="rx-more"><button data-rx="" data-id="${esc(k.id)}"${busy ? ' disabled' : ''}>Без реакции</button><button data-a="rx_back">Отмена</button></div></div>` : '';
  return `<div class="tk${k.mine ? ' mine' : ''}"><div class="tk-h"><span class="tk-s">${esc(k.subj)}</span><span>${k.mine ? 'ты' : esc(k.by)} · ${ago(k.at)}</span></div>
    <div class="tk-t">${esc(k.text)}</div><div class="tk-row">${st}<div class="tk-act">${acts}</div></div>${note ? `<div class="tk-note">${note}</div>` : ''}${picker}</div>`;
}
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c;
const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate() };
function svCard(s, big) {
  const long = s.text.length > 260 || s.text.split('\n').length > 5, open = svOpen[s.id];
  const vote = s.mine ? `<button class="tk-b" data-sv="del" data-id="${esc(s.id)}"${busy ? ' disabled' : ''}>${I('trash')}Удалить</button>`
    : `<button class="sv-v${s.voted ? ' on' : ''}" data-sv="vote" data-id="${esc(s.id)}"${busy ? ' disabled' : ''}><i>${ART().rx('heart')}</i>Помогло${s.votes ? ' · ' + s.votes : ''}</button>`;
  return `<div class="${big ? '' : 'sv'}">${big ? `<div class="sv-k"><i>${ART().rx('goat')}</i>Задача дня · ${esc(s.subj)}</div>` : `<div class="tk-h"><span class="tk-s">${esc(s.subj)}</span><span>${ago(s.at)}</span></div>`}
    <div class="sv-task">${esc(s.task)}</div><div class="sv-t${long && !open ? ' cut' : ''}">${esc(s.text)}</div>${long ? `<button class="sv-more" data-sv="more" data-id="${esc(s.id)}">${open ? 'Свернуть' : 'Показать полностью'}</button>` : ''}
    <div class="sv-f"><span>разобрал(а) ${s.mine ? 'ты' : esc(s.by)}${badges(s.by)}${s.mine && s.votes ? ` · ${s.votes} ${plural(s.votes, 'человеку помогло', 'людям помогло', 'людям помогло')}` : ''}</span>${vote}</div></div>`;
}
function renderSv() {
  const today = dayKey(Date.now()), td = SV.filter(s => dayKey(s.at) === today), best = td.slice().sort((a, b) => b.votes - a.votes || a.at - b.at)[0];
  const formBtn = `<button class="btn ghost" data-sv="form" style="margin-top:12px;width:100%">${I('plus')} Разобрать задачу</button>`;
  $('#svDay').innerHTML = best ? svCard(best, true) + formBtn
    : `<div class="empty">${ART().rx('goat') ? `<div style="width:64px;height:64px;margin:0 auto 6px">${ART().rx('goat')}</div>` : ''}<b>Сегодня задачу дня ещё никто не разобрал</b><span>Разбери сложную задачу из ДЗ — лучший разбор дня станет задачей дня, а за каждое «Помогло» ты получишь очко</span></div>${formBtn}`;
  const rest = SV.filter(s => s !== best).sort((a, b) => b.at - a.at).slice(0, 12), box = $('#svList');
  box.hidden = !rest.length; box.innerHTML = rest.length ? `<div class="lbl" style="margin-bottom:8px">Другие разборы за неделю</div>` + rest.map(s => svCard(s)).join('') : '';
}
function render() {
  const url = URL_(), box = $('#hpList');
  $$('#hpFilter button').forEach(x => x.classList.toggle('on', x.dataset.f === filter));
  if (!url) { box.innerHTML = `<div class="empty">${I('lock')}<b>Тикеты скоро заработают</b><span>Староста ещё не подключил сервер</span></div>`; $('#svDay').innerHTML = '<div class="empty"><b>Задача дня скоро заработает</b></div>'; badge(); return }
  if (!loaded) return;
  const pick = filter === 'open' ? LIST.filter(k => k.st === 'open' || (k.st === 'taken' && !k.mine && !k.mineT))
    : filter === 'mine' ? LIST.filter(k => (k.mine || k.mineT) && k.st !== 'done') .concat(LIST.filter(k => (k.mine || k.mineT) && k.st === 'done'))
    : LIST.filter(k => k.st === 'done');
  const sorted = filter === 'open' ? pick.sort((a, b) => (a.st === 'open' ? 0 : 1) - (b.st === 'open' ? 0 : 1) || b.at - a.at) : filter === 'done' ? pick.sort((a, b) => b.cl - a.cl) : pick;
  const E = { open: [I('sparkles'), 'Все разобрались', 'Сейчас никто не просит помощи'], mine: [I('inbox'), 'Здесь пусто', 'Тут будут твои тикеты и те, что ты взял(а)'], done: [I('trophy'), 'Пока ничего не решено', 'Помоги кому-нибудь — и попадёшь сюда'] }[filter];
  box.innerHTML = sorted.length ? sorted.map(card).join('') : `<div class="empty">${E[0]}<b>${E[1]}</b><span>${E[2]}</span></div>`;
  const me = (ME().name || '').trim().toLowerCase();
  $('#hpTop').innerHTML = TOP.length ? `<ol class="hp-top">${TOP.map(([n, c, rx]) => {
    const rxs = Object.entries(rx || {}).sort((a, b) => b[1] - a[1]).slice(0, 4), bd = BADGES[n] || [];
    return `<li><div class="nm"><span>${esc(n)}${n.trim().toLowerCase() === me ? ' (ты)' : ''}</span>
      ${bd.length ? `<div class="hp-bds">${bd.map(([s, k]) => `<small>${ART().badge(s, k)}${esc(ART().title(s))}</small>`).join('')}</div>` : ''}
      ${rxs.length ? `<div class="mrx">${rxs.map(([k, m]) => `<i title="${esc((ART().RX.find(r => r[0] === k) || [, ''])[1])}"><span>${ART().rx(k)}</span>${m > 1 ? '×' + m : ''}</i>`).join('')}</div>` : ''}</div>
      <em>${c} ${plural(c, 'очко', 'очка', 'очков')}</em></li>` }).join('')}</ol>` : '<div class="empty">Пока никто не помогал — стань первым</div>';
  renderSv(); badge();
}
const $$ = s => [...document.querySelectorAll(s)];
function badge() {
  const n = LIST.filter(k => k.st === 'open' && !k.mine).length, mineNew = LIST.some(k => k.st === 'taken' && k.mine);
  let el = tab.querySelector('.hb'); const txt = n > 9 ? '9+' : n ? String(n) : mineNew ? '!' : '';
  if (!txt) { if (el) el.remove(); return } if (!el) { el = document.createElement('i'); el.className = 'hb'; tab.appendChild(el) } el.textContent = txt;
}

// ---------- events ----------
$('#hpFilter').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; render() };
$('#hpList').addEventListener('click', e => { const o = e.target.closest('[data-rx]'); if (!o || o.disabled || busy) return;
  const rx = o.dataset.rx, id = o.dataset.id, name = (ART().RX.find(r => r[0] === rx) || [])[1];
  o.classList.add('pick'); if (navigator.vibrate) navigator.vibrate(30);
  setTimeout(() => { pickFor = ''; act('tk_done', id, name ? `Реакция «${name}» отправлена! Помощнику засчитано очко` : 'Отлично! Помощнику засчитано очко', { rx }) }, rx ? 450 : 0) });
$('#hpList').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, id = b.dataset.id;
  if (a === 'tk_take') act(a, id, 'Тикет твой! Свяжись с автором');
  if (a === 'tk_drop') act(a, id, 'Ты отказался(ась) — тикет снова открыт');
  if (a === 'tk_done') { pickFor = id; render(); return }
  if (a === 'rx_back') { pickFor = ''; render(); return }
  if (a === 'tk_cancel') { if (!b.classList.contains('warn')) { b.classList.add('warn'); b.lastChild.textContent = 'Точно закрыть?'; setTimeout(() => render(), 3000); return } act(a, id, 'Тикет закрыт') } };
$('#hpForm').onsubmit = async e => { e.preventDefault(); if (busy) return;
  if (!(ME().name || '').trim()) return toast(ERR.name); if (!URL_()) return toast('Сервер ещё не подключён');
  const subj = $('#hpSubj').value.trim(), text = $('#hpText').value.trim(); if (!subj || text.length < 3) return toast(ERR.empty);
  busy = true; $('#hpSend').disabled = true;
  try { const j = await api({ t: 'tk_new', subj, text }); if (j && j.ok) { $('#hpText').value = ''; $('#hpSubj').value = ''; filter = 'mine'; toast('Тикет создан — класс его увидит') } else toast(ERR[j && j.err] || 'Не получилось, попробуй ещё раз') }
  catch (x) { toast('Нет связи с сервером') }
  busy = false; $('#hpSend').disabled = false; await load() };
const svClick = e => { const b = e.target.closest('[data-sv]'); if (!b || b.disabled) return; const a = b.dataset.sv, id = b.dataset.id;
  if (a === 'more') { svOpen[id] = !svOpen[id]; renderSv(); return }
  if (a === 'form') { const f = $('#svForm'); f.hidden = !f.hidden; if (!f.hidden) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => $('#svSubj').focus(), 350) } return }
  if (a === 'vote') { const s = SV.find(x => x.id === id); act('tk_sv_vote', id, j => j.voted ? 'Спасибо! Автор получил очко' : 'Голос убран') ; if (s && !s.mine) { s.voted = !s.voted; s.votes += s.voted ? 1 : -1; renderSv() } }
  if (a === 'del') { if (!b.classList.contains('warn')) { b.classList.add('warn'); b.lastChild.textContent = 'Точно удалить?'; setTimeout(() => renderSv(), 3000); return } act('tk_sv_del', id, 'Разбор удалён') } };
$('#svDay').onclick = svClick; $('#svList').onclick = svClick;
$('#svF').onsubmit = async e => { e.preventDefault(); if (busy) return;
  if (!(ME().name || '').trim()) return toast(ERR.name); if (!URL_()) return toast('Сервер ещё не подключён');
  const subj = $('#svSubj').value.trim(), task = $('#svTask').value.trim(), text = $('#svText').value.trim();
  if (!subj || !task || text.length < 10) return toast(ERRSV.empty);
  busy = true; $('#svSend').disabled = true;
  try { const j = await api({ t: 'tk_sv_new', subj, task, text }); if (j && j.ok) { ['#svSubj', '#svTask', '#svText'].forEach(s => $(s).value = ''); $('#svForm').hidden = true; toast('Разбор опубликован — класс его увидит') } else toast({ ...ERR, ...ERRSV }[j && j.err] || 'Не получилось, попробуй ещё раз') }
  catch (x) { toast('Нет связи с сервером') }
  busy = false; $('#svSend').disabled = false; await load(); $('#svDay').scrollIntoView({ behavior: 'smooth', block: 'center' }) };
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.v === 'help' && Date.now() - loadedAt > 15e3) load() });
setInterval(() => { if (!document.hidden && !pickFor && !busy && (sec.classList.contains('on') || Date.now() - loadedAt > 5 * 60e3)) load() }, 60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - loadedAt > 60e3) load() });
render(); setTimeout(load, 1200);
window.Help = { load };
})();
