/* Панель управления внутри сайта: учитель и старосты (ученики с правами).
   Новой роли нет: роль хранится в зашифрованной записи доступа как 'teacher' или 'student', а права — списком perms.
   Запись (имя, роль, права, ключ GitHub) зашифрована личным кодом (PBKDF2 600k + AES-GCM) и лежит в teacher.json.
   Без кода её не расшифровать; без ключа GitHub ничего нельзя сохранить — правка интерфейса ничего не даёт. */
(() => {
const REPO = 'stepanovarsentij-ship-it/stepixland.ru', FILE = 'data.json', KEY = 'starosta_admin', TZ = 'Europe/Moscow';
const API = `https://api.github.com/repos/${REPO}/contents/${FILE}`;
const PERMS = { changes: 'Замены и отмены', hw: 'Домашка', week: 'Постоянное расписание', notices: 'Объявления', events: 'События и напоминания' };
const ALL = Object.keys(PERMS);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I = (n, c) => window.Icon ? Icon(n, c) : '';
const WD = ['', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'], WS = ['', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const KINDS = { test: ['Контрольная', 'target'], sam: ['Самостоятельная', 'edit'], event: ['Мероприятие', 'users'], date: ['Важная дата', 'star'], remind: ['Напоминание', 'bell'] };
let AUTH = null, D = null, ORIG = '', SHA = '', day = '', wday = 1, hwF = 'up', editId = null, noteId = null, evId = null, evKind = 'event', loaded = false, logMine = false;
try { AUTH = JSON.parse(localStorage.getItem(KEY) || 'null') } catch (e) {}
const norm = a => { if (!a || !a.token) return null; a.role = a.role || 'teacher'; a.perms = a.role === 'admin' ? ALL.slice() : Array.isArray(a.perms) && a.perms.length ? a.perms.filter(p => ALL.includes(p)) : (a.role === 'teacher' ? ALL.slice() : ['hw', 'notices', 'changes', 'events']); return a };
AUTH = norm(AUTH);
const can = p => !!(AUTH && AUTH.perms.includes(p));
const roleName = () => AUTH && AUTH.role === 'teacher' ? 'Учитель' : 'Староста';
const isAdm = () => AUTH && AUTH.role === 'admin';

// ---------- styles ----------
const css = document.createElement('style'); css.textContent = `
#v-teach .t-sub{color:var(--soft);margin:-8px 0 14px;font-size:14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#v-teach .t-role{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(255,59,71,.14);color:#ff8a92;font-size:12px;font-weight:800}
#v-teach input,#v-teach textarea,#v-teach select,.t-in{width:100%;background:#0f0f12;border:1px solid var(--line);border-radius:14px;padding:12px 14px;outline:none;color:var(--ink);font:inherit;transition:border-color .25s,box-shadow .25s}
#v-teach input:focus,#v-teach textarea:focus,.t-in:focus{border-color:rgba(255,59,71,.6);box-shadow:0 0 0 4px rgba(255,59,71,.12)}
#v-teach textarea{min-height:84px;resize:vertical}
.t-lbl{display:block;font-size:12px;font-weight:700;color:var(--soft);text-transform:uppercase;letter-spacing:.06em;margin:14px 0 6px}.t-lbl:first-child{margin-top:0}
.t-row{display:flex;gap:8px;align-items:center}.t-row>*{flex:1;min-width:0}
.t-ghost{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--line);background:transparent;border-radius:14px;padding:11px 14px;font-weight:700;color:var(--ink);transition:transform .3s var(--spring),background .3s}
.t-ghost:active,.t-chip:active,.t-mini:active{transform:scale(.95)}
.t-tabs{display:flex;gap:4px;overflow-x:auto;padding:4px;background:var(--card);border:1px solid var(--line);border-radius:18px;margin:0 0 14px;scrollbar-width:none}
.t-tabs::-webkit-scrollbar{display:none}
.t-tabs button{flex:1 0 auto;display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;background:transparent;border-radius:14px;padding:10px 12px;font-weight:700;font-size:13.5px;color:var(--soft);transition:background .3s,color .3s}
.t-tabs button.on{background:var(--red);color:#fff;box-shadow:0 6px 20px -8px var(--red)}
.t-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
.t-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--card);border-radius:999px;padding:8px 14px;font-weight:700;font-size:14px;color:var(--ink);transition:transform .3s var(--spring),background .3s,color .3s}
.t-chip.on{background:#fff;color:#111}
.tview{display:none}.tview.on{display:block;animation:tIn .45s var(--ease) both}@keyframes tIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.t-les{display:grid;gap:10px}
.t-lhead{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.t-lhead b{font-weight:800}.t-lhead small{color:var(--soft);white-space:nowrap}
.t-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#0f0f12;border:1px solid var(--line);border-radius:14px;padding:3px}
.t-seg button{border:0;background:transparent;border-radius:11px;padding:9px 2px;font-size:13px;font-weight:700;color:var(--soft);transition:background .25s,color .25s}
.t-seg button.on{background:var(--card2);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}
.t-seg button.on[data-t=cancel]{background:rgba(255,59,71,.18);color:#ff8a92}
.t-seg button.on[data-t=replace]{background:rgba(245,199,106,.16);color:var(--gold)}
.t-seg button.on[data-t=room]{background:rgba(90,169,255,.16);color:#8cc4ff}
.t-mark{display:inline-block;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;margin-left:6px;background:rgba(245,199,106,.16);color:var(--gold);vertical-align:2px}
.t-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:12px 0;border-top:1px solid var(--line)}.t-item:first-child{border-top:0;padding-top:0}
.t-item b{font-weight:800}.t-item p{grid-column:1/-1;margin:0;color:#d7d7de;font-size:15px;white-space:pre-wrap;overflow-wrap:anywhere}.t-item small{grid-column:1/-1;color:var(--soft);font-size:12px}
.t-acts{display:flex;gap:6px;align-items:flex-start}
.t-mini{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);background:#0f0f12;border-radius:10px;padding:6px 10px;font-size:13px;font-weight:700;color:var(--ink);transition:transform .3s var(--spring),background .25s}
.t-mini.warn{background:var(--red);border-color:var(--red);color:#fff}
.t-dayh{font:800 12px/1 Unbounded,sans-serif;color:var(--soft);margin:18px 0 10px;letter-spacing:.06em}
.t-slot{display:grid;grid-template-columns:24px 1fr 76px;grid-template-areas:"n s r" ". a a";gap:6px;align-items:center;margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid var(--line)}
.t-slot:last-of-type{border-bottom:0}.t-slot .t-n{grid-area:n;font-weight:800;color:var(--soft);text-align:center}.t-slot [data-f=s]{grid-area:s}.t-slot [data-f=r]{grid-area:r}.t-slot .t-acts{grid-area:a;justify-content:flex-end}
#v-teach .t-slot input{padding:10px 12px}
.t-hint{color:var(--soft);font-size:13px;margin:8px 0 0;line-height:1.45}
.t-note{border-left:3px solid var(--red);padding:12px 14px;background:rgba(255,59,71,.08);border-radius:0 14px 14px 0;margin:10px 0 0;white-space:pre-wrap}
.t-check{display:flex;gap:12px;align-items:flex-start;margin-top:14px;padding:12px;border-radius:14px;border:1px solid var(--line);background:#0f0f12;cursor:pointer}
#v-teach .t-check input{width:22px;height:22px;min-height:0;padding:0;margin:1px 0 0;accent-color:var(--red);flex:none}
.t-check b{display:block;font-weight:800;font-size:14px}.t-check small{color:var(--soft);font-size:12px}
.t-tt{display:inline-block;background:rgba(255,59,71,.16);color:#ff8a92;border-radius:8px;padding:1px 8px;font-size:11px;font-weight:800;margin-left:6px;vertical-align:2px}
.t-tt.gold{background:rgba(245,199,106,.16);color:var(--gold)}.t-tt.blue{background:rgba(90,169,255,.16);color:#8cc4ff}
.t-empty{display:grid;justify-items:center;gap:6px;text-align:center;color:var(--soft);padding:18px 6px}.t-empty .ic{width:36px;height:36px;color:var(--soft)}
.t-log{display:grid;grid-template-columns:36px minmax(0,1fr);gap:10px;padding:10px 0;border-top:1px solid var(--line)}.t-log:first-child{border-top:0;padding-top:0}
.t-log .av{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;font-weight:800;background:linear-gradient(145deg,var(--red),var(--red2))}
.t-log .av.st{background:linear-gradient(145deg,#5aa9ff,#2f6fd6)}
.t-log b{font-weight:800;font-size:14px}.t-log span{display:block;color:#d7d7de;font-size:14px}.t-log small{color:var(--soft);font-size:12px}
.t-save{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 76px);transform:translate(-50%,calc(100% + 100px));width:min(600px,calc(100% - 24px));display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:12px;background:rgba(24,24,28,.94);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid var(--line);border-radius:20px;box-shadow:0 20px 50px -20px #000;transition:transform .55s var(--spring);z-index:15}
.t-save.show{transform:translate(-50%,0)}
.t-save span{flex:1 0 100%;font-size:13px;font-weight:700;color:var(--soft);padding:0 4px}.t-save .t-ghost{flex:0 0 auto}.t-save .btn{flex:1}
.t-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 14px);transform:translate(-50%,-200%);background:#fff;color:#111;font-weight:800;padding:10px 16px;border-radius:14px;transition:transform .5s var(--spring);z-index:46;max-width:calc(100% - 24px);text-align:center}
.t-toast.show{transform:translate(-50%,0)}.t-toast.err{background:var(--red);color:#fff}
.tlink{display:inline-flex;align-items:center;gap:6px;margin:14px auto 0;border:0;background:none;color:var(--soft);font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.tabs button[hidden]{display:none}
.tabs.t5{grid-template-columns:repeat(5,1fr)}`;
document.head.appendChild(css);

// ---------- markup ----------
const sec = document.createElement('section'); sec.className = 'view'; sec.id = 'v-teach';
sec.innerHTML = `<div class="kick" id="t_kick">староста // панель</div><div class="ttl" id="t_ttl">Панель</div><div class="slider"></div>
<p class="t-sub"><span class="t-role" id="t_role"></span><span id="t_upd">Загружаю…</span></p>
<nav class="t-tabs" id="t_tabs"></nav>
<div>
<div class="tview" id="t_v-day">
  <div class="t-chips" id="t_dChips"></div>
  <div class="card" style="padding:12px 16px"><label class="t-lbl" for="t_dDate">Или выберите дату</label><input type="date" id="t_dDate"></div>
  <div class="t-dayh" id="t_dTitle"></div><div id="t_dList"></div>
  <div class="t-row" style="margin-top:4px"><button class="t-ghost" id="t_dAdd">${I('plus')} Доп. урок</button><button class="t-ghost" id="t_dReset">${I('refresh')} Сбросить день</button></div>
  <p class="t-hint">«Замена» — другой предмет вместо урока. «Кабинет» — урок тот же, но в другом кабинете. Действует только в выбранный день.</p>
</div>
<div class="tview" id="t_v-hw">
  <form class="card" id="t_hwForm"><div class="kick" id="t_hwMode" style="margin-bottom:12px">новое задание</div>
    <label class="t-lbl" for="t_hwS">Предмет</label><input id="t_hwS" list="t_subjects" required autocomplete="off" placeholder="Начните вводить предмет">
    <label class="t-lbl" for="t_hwD">К какому дню</label><input id="t_hwD" type="date" required>
    <label class="t-lbl" for="t_hwT">Задание</label><textarea id="t_hwT" required placeholder="Например: §12, упр. 3–5"></textarea>
    <label class="t-check"><input type="checkbox" id="t_hwTest"><span><b>Контрольная / проверочная</b><small>У учеников появится отсчёт и напоминание накануне в 19:00</small></span></label>
    <div class="t-row" style="margin-top:12px"><button class="btn" id="t_hwBtn">Добавить</button><button type="button" class="t-ghost" id="t_hwCancel" hidden>Отмена</button></div></form>
  <div class="t-chips" id="t_hwF"><button class="t-chip on" data-f="up">Ближайшие</button><button class="t-chip" data-f="all">Все</button></div>
  <div id="t_hwList"></div>
</div>
<div class="tview" id="t_v-week">
  <div class="t-chips" id="t_wChips"></div>
  <div class="card"><div id="t_wList"></div><button class="t-ghost" id="t_wAdd" style="width:100%;margin-top:4px">${I('plus')} Урок в конец дня</button>
  <p class="t-hint">Пустой предмет — «окно». Это постоянное расписание на каждую неделю; разовые замены — во вкладке «Изменения».</p></div>
</div>
<div class="tview" id="t_v-notes">
  <form class="card" id="t_nForm"><div class="kick" id="t_nMode" style="margin-bottom:12px">новое объявление</div>
    <label class="t-lbl" for="t_nTitle">Заголовок (необязательно)</label><input id="t_nTitle" maxlength="80" placeholder="Например: Классный час">
    <label class="t-lbl" for="t_nT">Текст</label><textarea id="t_nT" required maxlength="1000" placeholder="Например: завтра классный час в 14:40, каб. 305"></textarea>
    <label class="t-lbl" for="t_nU">Показывать до (включительно)</label><input id="t_nU" type="date">
    <label class="t-check"><input type="checkbox" id="t_nImp"><span><b>Важное уведомление</b><small>Закрепится сверху красной плашкой и придёт уведомлением тем, у кого открыт сайт</small></span></label>
    <div id="t_nPrev"></div>
    <div class="t-row" style="margin-top:12px"><button class="btn" id="t_nBtn">Опубликовать</button><button type="button" class="t-ghost" id="t_nCancel" hidden>Отмена</button></div></form>
  <div class="t-dayh">ОБЪЯВЛЕНИЯ</div><div class="card" id="t_nList"></div>
</div>
<div class="tview" id="t_v-events">
  <form class="card" id="t_eForm"><div class="kick" id="t_eMode" style="margin-bottom:12px">новое событие</div>
    <div class="t-chips" id="t_eKinds">${Object.entries(KINDS).map(([k, [n, ic]]) => `<button type="button" class="t-chip${k === 'event' ? ' on' : ''}" data-k="${k}">${I(ic)} ${n}</button>`).join('')}</div>
    <label class="t-lbl" for="t_eTitle">Название</label><input id="t_eTitle" required maxlength="80" placeholder="Например: Экскурсия в музей">
    <div class="t-row"><div><label class="t-lbl" for="t_eD">Дата</label><input id="t_eD" type="date" required></div><div><label class="t-lbl" for="t_eTime">Время</label><input id="t_eTime" type="time"></div></div>
    <label class="t-lbl" for="t_eNote">Подробности</label><textarea id="t_eNote" maxlength="600" placeholder="Что взять, куда прийти…"></textarea>
    <label class="t-check"><input type="checkbox" id="t_eRem"><span><b>Напомнить всему классу</b><small>Событие с будильником появится в календаре у всех, кто подписан; без времени — накануне в 19:00</small></span></label>
    <div class="t-row" style="margin-top:12px"><button class="btn" id="t_eBtn">Добавить</button><button type="button" class="t-ghost" id="t_eCancel" hidden>Отмена</button></div></form>
  <div class="t-dayh">ПРЕДСТОЯЩИЕ</div><div class="card" id="t_eList"></div>
</div>
<div class="tview" id="t_v-polls">
  <form class="card" id="t_pForm"><div class="kick" style="margin-bottom:12px">новый опрос</div>
    <label class="t-lbl" for="t_pQ">Вопрос</label><input id="t_pQ" required maxlength="140" placeholder="Например: Куда поедем на экскурсию?">
    <label class="t-lbl" for="t_pO">Варианты — каждый с новой строки (2–6)</label><textarea id="t_pO" required placeholder="Музей&#10;Каток&#10;Кино"></textarea>
    <label class="t-lbl" for="t_pU">Голосование до (включительно)</label><input id="t_pU" type="date">
    <p class="t-hint">Голос — один с устройства, ученик может передумать. Все видят только проценты.</p>
    <div class="t-row" style="margin-top:12px"><button class="btn">Создать опрос</button></div></form>
  <div class="t-dayh">ОПРОСЫ</div><div class="card" id="t_pList"></div>
</div>
<div class="tview" id="t_v-duty">
  <form class="card" id="t_yForm"><div class="kick" style="margin-bottom:12px">дежурство в столовой</div>
    <label class="t-lbl" for="t_yN">Кто дежурит в столовой — по очереди, каждый с новой строки</label><textarea id="t_yN" style="min-height:140px" placeholder="Иванов Иван&#10;Петрова Маша"></textarea>
    <div class="t-row"><div><label class="t-lbl" for="t_yP">Дежурных в день</label><input id="t_yP" type="number" min="1" max="4" value="2"></div><div><label class="t-lbl" for="t_yS">Начиная с</label><input id="t_yS" type="date"></div></div>
    <p class="t-hint">Очередь идёт только по учебным дням. Если кто-то заболел — поставьте замену на конкретный день ниже.</p>
    <div class="t-row" style="margin-top:12px"><button class="btn">Применить</button></div></form>
  <div class="card"><div class="t-lbl" style="margin-top:0">Замена на день</div><div class="t-row"><input id="t_yOD" type="date"><input id="t_yON" placeholder="Кто дежурит, через запятую"></div><div class="t-row" style="margin-top:8px"><button class="t-ghost" id="t_yOB" type="button">${I('plus')} Поставить замену</button></div></div>
  <div class="t-dayh">БЛИЖАЙШИЕ ДНИ</div><div class="card" id="t_yPrev"></div>
</div>
<div class="tview" id="t_v-log">
  <div class="t-chips" id="t_lF"><button class="t-chip on" data-m="0">Все действия</button><button class="t-chip" data-m="1">Только мои</button></div>
  <div class="card" id="t_logList"></div>
  <p class="t-hint">История хранится вместе с данными сайта: кто, когда и что изменил. Полная история правок — в журнале GitHub.</p>
</div>
</div>
<div style="text-align:center"><button class="tlink" id="t_logout">${I('logout')} Выйти из панели на этом устройстве</button></div>
<datalist id="t_subjects"></datalist>`;
document.getElementById('v-me').after(sec);

const tab = document.createElement('button'); tab.dataset.v = 'teach'; tab.id = 't_tab'; tab.hidden = true;
document.getElementById('tabs').appendChild(tab);
const extra = document.createElement('div');
extra.innerHTML = `<div class="t-save" id="t_save" role="status"><span id="t_saveTxt"></span><button class="t-ghost" id="t_undo">Отменить</button><button class="btn" id="t_saveBtn">Сохранить для всех</button></div><div class="t-toast" id="t_toast" role="status" aria-live="polite"></div>`;
document.body.append(...extra.children);
const link = document.getElementById('teacherLink');

// ---------- helpers ----------
const parts = (o) => { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', ...o }).formatToParts(new Date())) p[x.type] = x.value; return p };
const today = () => { const p = parts(); return `${p.year}-${p.month}-${p.day}` };
const stamp = () => { const p = parts(); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}+03:00` };
const addDays = (ds, n) => { const d = new Date(ds + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) };
const wdOf = ds => { const w = new Date(ds + 'T12:00:00Z').getUTCDay(); return w === 0 ? 7 : w };
const human = ds => { const [, m, d] = ds.split('-').map(Number); return `${d} ${MON[m - 1]}` };
const bellsOf = wd => (D.dayBells && D.dayBells[wd]) || D.bells;
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
const when = iso => { try { return new Date(iso).toLocaleString('ru-RU', { timeZone: TZ, day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) } catch (e) { return '' } };
function toast(t, err) { const el = $('#t_toast'); el.textContent = t; el.className = 't-toast show' + (err ? ' err' : ''); clearTimeout(toast.t); toast.t = setTimeout(() => el.className = 't-toast' + (err ? ' err' : ''), 3200) }
function confirmBtn(b, label, fn) { if (!b.classList.contains('warn')) { const old = b.innerHTML; b.classList.add('warn'); b.textContent = label; setTimeout(() => { if (b.isConnected) { b.classList.remove('warn'); b.innerHTML = old } }, 3000); return } fn() }

// ---------- GitHub ----------
const b64enc = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 0x8000) o += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(o) };
const b64dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
const hdr = () => ({ Authorization: 'Bearer ' + AUTH.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' });
function migrate(d) {
  d.changes = d.changes || []; d.hw = d.hw || []; d.week = d.week || {}; d.notices = d.notices || []; d.events = d.events || []; d.log = d.log || []; d.polls = d.polls || [];
  if (d.notice && d.notice.t) { d.notices.unshift({ id: 'n_legacy', t: d.notice.t, ...(d.notice.until ? { until: d.notice.until } : {}), at: d.updated || stamp(), by: '—' }) }
  delete d.notice; return d;
}
async function pull() {
  const r = await fetch(API + '?ref=main&t=' + Date.now(), { headers: hdr(), cache: 'no-store' });
  if (r.status === 401) throw new Error('auth'); if (!r.ok) throw new Error('http ' + r.status);
  const j = await r.json(); SHA = j.sha; const raw = JSON.parse(b64dec(j.content)); ORIG = JSON.stringify(migrate(JSON.parse(JSON.stringify(raw)))); D = JSON.parse(ORIG);
}
function diffLog(O, N) {
  const out = [], byId = (a) => Object.fromEntries((a || []).map(x => [x.id, x]));
  const oh = byId(O.hw), nh = byId(N.hw);
  for (const h of N.hw) { const o = oh[h.id]; if (!o) out.push(`добавил(а) ДЗ: ${h.s} к ${human(h.d)}`); else if (o.t !== h.t || o.d !== h.d || o.s !== h.s || !!o.test !== !!h.test) out.push(`изменил(а) ДЗ: ${h.s} (${human(h.d)})`) }
  for (const h of O.hw || []) if (!nh[h.id] && h.d >= addDays(today(), -60)) out.push(`удалил(а) ДЗ: ${h.s} (${human(h.d)})`);
  const ck = c => `${c.d}|${c.n}`, oc = Object.fromEntries((O.changes || []).map(c => [ck(c), c])), nc = Object.fromEntries(N.changes.map(c => [ck(c), c]));
  const days = new Set();
  for (const k of new Set([...Object.keys(oc), ...Object.keys(nc)])) if (JSON.stringify(oc[k]) !== JSON.stringify(nc[k]) && k.split('|')[0] >= addDays(today(), -14)) days.add(k.split('|')[0]);
  for (const d of [...days].sort()) { const L = N.changes.filter(c => c.d === d); const x = L.filter(c => c.t === 'cancel').length, r = L.filter(c => c.t === 'replace').length, m = L.filter(c => c.t === 'room').length;
    out.push(`обновил(а) уроки на ${human(d)}` + (x + r + m ? ': ' + [x && `отмен ${x}`, r && `замен ${r}`, m && `смена кабинета ${m}`].filter(Boolean).join(', ') : ': всё как обычно')) }
  if (JSON.stringify(O.week) !== JSON.stringify(N.week)) { const ch = [1, 2, 3, 4, 5, 6].filter(w => JSON.stringify((O.week || {})[w]) !== JSON.stringify(N.week[w])); out.push(`изменил(а) постоянное расписание: ${ch.map(w => WS[w]).join(', ')}`) }
  const on = byId(O.notices), nn = byId(N.notices);
  for (const n of N.notices) { const o = on[n.id]; if (!o) out.push(`${n.imp ? 'важное ' : ''}объявление: «${(n.title || n.t).slice(0, 40)}»`); else if (o.t !== n.t || o.title !== n.title || o.until !== n.until || !!o.imp !== !!n.imp) out.push(`изменил(а) объявление «${(n.title || n.t).slice(0, 40)}»`) }
  for (const n of O.notices || []) if (!nn[n.id]) out.push(`убрал(а) объявление «${(n.title || n.t).slice(0, 40)}»`);
  const oe = byId(O.events), ne = byId(N.events);
  for (const e of N.events) { const o = oe[e.id]; if (!o) out.push(`${KINDS[e.kind] ? KINDS[e.kind][0].toLowerCase() : 'событие'}: «${e.title}» ${human(e.d)}${e.remind ? ' (с напоминанием)' : ''}`); else if (JSON.stringify(o) !== JSON.stringify(e)) out.push(`изменил(а) событие «${e.title}»`) }
  for (const e of O.events || []) if (!ne[e.id] && e.d >= addDays(today(), -30)) out.push(`удалил(а) событие «${e.title}»`);
  const op = byId(O.polls), np = byId(N.polls); for (const p of N.polls || []) if (!op[p.id]) out.push(`опрос: «${p.q}»`); for (const p of O.polls || []) if (!np[p.id]) out.push(`убрал(а) опрос «${p.q}»`);
  if (JSON.stringify(O.duty || null) !== JSON.stringify(N.duty || null)) out.push('обновил(а) дежурство в столовой');
  return out;
}
async function push() {
  const t = today(), O = JSON.parse(ORIG);
  D.changes = D.changes.filter(c => c.d >= addDays(t, -14)); D.hw = D.hw.filter(h => h.d >= addDays(t, -60));
  D.notices = D.notices.filter(n => n.t && !(n.until && n.until < addDays(t, -7))); D.events = D.events.filter(e => e.d >= addDays(t, -30)); D.polls = (D.polls || []).filter(p => !p.until || p.until >= addDays(t, -30)); if (D.duty && D.duty.over) for (const k of Object.keys(D.duty.over)) if (k < addDays(t, -7)) delete D.duty.over[k];
  const acts = diffLog(O, D), at = stamp();
  if (acts.length) D.log = [...acts.map(a => ({ at, by: AUTH.name, role: AUTH.role === 'teacher' ? 'teacher' : 'student', act: a })), ...(D.log || [])].slice(0, 80);
  D.updated = at;
  const r = await fetch(API, { method: 'PUT', headers: { ...hdr(), 'Content-Type': 'application/json' }, body: JSON.stringify({ message: `${roleName()}: ${acts.slice(0, 3).join('; ') || 'правки'} (${AUTH.name})`, content: b64enc(JSON.stringify(D, null, 1) + '\n'), sha: SHA, branch: 'main' }) });
  if (r.status === 409 || r.status === 422) throw new Error('conflict'); if (r.status === 401 || r.status === 403) throw new Error('auth'); if (!r.ok) throw new Error('http ' + r.status);
  const j = await r.json(); SHA = j.content.sha; ORIG = JSON.stringify(D);
}
const isDirty = () => !!D && JSON.stringify(D) !== ORIG;
function summary() { const O = JSON.parse(ORIG || '{}'); const a = diffLog(O, D); return a.length ? a.slice(0, 2).join(' · ') + (a.length > 2 ? ` и ещё ${a.length - 2}` : '') : 'правки' }
function dirty() { const d = isDirty(); $('#t_save').classList.toggle('show', d); if (d) $('#t_saveTxt').textContent = 'Не сохранено · ' + summary(); return d }
$('#t_saveBtn').onclick = async () => { const b = $('#t_saveBtn'); b.disabled = true; b.textContent = 'Сохраняю…';
  try { await push(); dirty(); renderUpd(); renderLog(); if (window.siteApply) window.siteApply(JSON.parse(ORIG)); toast('Сохранено! У всех обновится через 1–2 минуты') }
  catch (e) { if (e.message === 'conflict') { toast('Данные успели измениться — обновил, повторите правку', 1); await reload() } else if (e.message === 'auth') toast('Ключ не подходит или истёк — нужен новый', 1); else toast('Не получилось сохранить: нет сети?', 1) }
  b.disabled = false; b.textContent = 'Сохранить для всех' };
$('#t_undo').onclick = () => { D = JSON.parse(ORIG); resetHwForm(); resetNote(); resetEv(); renderAll(); dirty() };
addEventListener('beforeunload', e => { if (isDirty()) { e.preventDefault(); e.returnValue = '' } });
function renderUpd() { $('#t_upd').textContent = D && D.updated ? `сохранено ${when(D.updated)}` : '' }

// ---------- subjects ----------
const subjects = () => [...new Set(Object.values(D.week).flat().map(l => l && l.s).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'));
const renderSubjects = () => { $('#t_subjects').innerHTML = subjects().map(s => `<option value="${esc(s)}">`).join('') };

// ---------- changes for a day ----------
function baseLessons(ds) { const wd = wdOf(ds), base = D.week[wd] || [], bl = bellsOf(wd), out = [];
  for (let i = 0; i < Math.max(base.length, bl.length); i++) { const b = base[i]; if (b && b.s && bl[i]) out.push({ n: i + 1, s: b.s, r: b.r || '' }) } return out }
function renderDay() { const t = today(), opts = [[t, 'Сегодня'], [addDays(t, 1), 'Завтра']]; for (let i = 2; i < 8; i++) { const d = addDays(t, i); if (wdOf(d) !== 7) opts.push([d, WS[wdOf(d)] + ' ' + (+d.slice(8))]) }
  $('#t_dChips').innerHTML = opts.map(([d, l]) => `<button class="t-chip${d === day ? ' on' : ''}" data-d="${d}">${l}</button>`).join('');
  $('#t_dDate').value = day; const wd = wdOf(day), bl = bellsOf(wd); $('#t_dTitle').textContent = `${WD[wd]}, ${human(day)}`.toUpperCase();
  const base = baseLessons(day), ch = D.changes.filter(c => c.d === day), extra = ch.filter(c => !base.some(b => b.n === c.n)).sort((a, b) => a.n - b.n);
  if (!base.length && !extra.length) { $('#t_dList').innerHTML = `<div class="card"><div class="t-empty">${I('calendar')}<b>По расписанию уроков нет</b><span>Можно добавить дополнительный урок</span></div></div>`; return }
  const card = (l, c, isExtra) => { const t = c ? c.t : '', st = bl[l.n - 1] ? bl[l.n - 1][0] : '';
    return `<div class="card t-les" data-n="${l.n}"><div class="t-lhead"><b>${l.n}. ${esc(isExtra ? 'Дополнительный урок' : l.s)}${l.r && !isExtra ? ` · каб. ${esc(l.r)}` : ''}${t && !isExtra ? `<span class="t-mark">${t === 'cancel' ? 'отменён' : t === 'room' ? 'кабинет' : 'замена'}</span>` : ''}</b><small>${st}</small></div>
    ${isExtra ? '' : `<div class="t-seg">${[['', 'Обычно'], ['cancel', 'Отмена'], ['replace', 'Замена'], ['room', 'Кабинет']].map(([v, n]) => `<button type="button" data-t="${v}" class="${t === v ? 'on' : ''}">${n}</button>`).join('')}</div>`}
    ${t === 'replace' ? `<div class="t-row"><input data-f="s" list="t_subjects" placeholder="Какой предмет" value="${esc(c.s || '')}"><input data-f="r" placeholder="Каб." value="${esc(c.r || '')}" style="flex:0 0 90px"></div>` : ''}
    ${t === 'room' ? `<input data-f="r" placeholder="Новый кабинет" value="${esc(c.r || '')}">` : ''}
    ${isExtra ? `<button type="button" class="t-mini" data-del="${l.n}" style="justify-self:start">${I('trash')} Убрать урок</button>` : ''}</div>` };
  $('#t_dList').innerHTML = base.map(l => card(l, ch.find(c => c.n === l.n), false)).join('') + extra.map(c => card({ n: c.n }, c, true)).join('') }
function setChange(n, patch) { let c = D.changes.find(c => c.d === day && c.n === n);
  if (patch === null) { D.changes = D.changes.filter(x => x !== c); return }
  if (!c) { c = { d: day, n }; D.changes.push(c) } Object.assign(c, patch); for (const k of Object.keys(c)) if (c[k] === '' || c[k] == null) delete c[k];
  if (c.t !== 'replace') delete c.s; if (c.t === 'cancel') delete c.r }
$('#t_dChips').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { day = b.dataset.d; renderDay() } };
$('#t_dDate').onchange = e => { if (e.target.value) { day = e.target.value; renderDay() } };
$('#t_dList').addEventListener('click', e => { const cd = e.target.closest('[data-n]'); if (!cd) return; const n = +cd.dataset.n;
  const sb = e.target.closest('.t-seg button'); if (sb) { const t = sb.dataset.t; setChange(n, t ? { t } : null); renderDay(); dirty(); const f = $(`#t_dList [data-n="${n}"] input`); if (f) f.focus() }
  if (e.target.closest('[data-del]')) { setChange(n, null); renderDay(); dirty() } });
$('#t_dList').addEventListener('input', e => { const f = e.target.dataset.f; if (!f) return; setChange(+e.target.closest('[data-n]').dataset.n, { [f]: e.target.value.trim() }); dirty() });
$('#t_dAdd').onclick = () => { const bl = bellsOf(wdOf(day)), used = new Set([...baseLessons(day).map(l => l.n), ...D.changes.filter(c => c.d === day).map(c => c.n)]);
  let n = 1; while (used.has(n)) n++; if (n > bl.length) { toast('На этот день больше нет звонков', 1); return }
  D.changes.push({ d: day, n, t: 'replace' }); renderDay(); dirty(); const f = $(`#t_dList [data-n="${n}"] input`); if (f) f.focus() };
$('#t_dReset').onclick = () => { D.changes = D.changes.filter(c => c.d !== day); renderDay(); dirty() };

// ---------- homework ----------
function nextDateOf(s) { const t = today(); for (let i = 1; i < 15; i++) { const d = addDays(t, i); if (baseLessons(d).some(l => l.s.toLowerCase() === s.toLowerCase())) return d } return addDays(t, 1) }
function resetHwForm() { editId = null; $('#t_hwForm').reset(); $('#t_hwTest').checked = false; $('#t_hwMode').textContent = 'новое задание'; $('#t_hwBtn').textContent = 'Добавить'; $('#t_hwCancel').hidden = true }
function renderHW() { const t = today(), items = D.hw.filter(h => hwF === 'all' || h.d >= t).sort((a, b) => a.d.localeCompare(b.d) || a.s.localeCompare(b.s, 'ru'));
  if (!items.length) { $('#t_hwList').innerHTML = `<div class="card"><div class="t-empty">${I('book')}<b>Пока нет заданий</b><span>Добавьте первое через форму выше</span></div></div>`; return }
  const g = {}; items.forEach(h => (g[h.d] = g[h.d] || []).push(h));
  $('#t_hwList').innerHTML = Object.entries(g).map(([d, a]) => `<div class="t-dayh">${(WD[wdOf(d)] + ', ' + human(d)).toUpperCase()}</div><div class="card">${a.map(h => `<div class="t-item"><b>${esc(h.s)}${h.test ? '<span class="t-tt">контрольная</span>' : ''}</b><div class="t-acts"><button class="t-mini" data-ed="${esc(h.id)}" aria-label="Изменить">${I('edit')}</button><button class="t-mini" data-rm="${esc(h.id)}" aria-label="Удалить">${I('trash')}</button></div><p>${esc(h.t)}</p></div>`).join('')}</div>`).join('') }
$('#t_hwS').addEventListener('change', () => { const s = $('#t_hwS').value.trim(); if (s && !editId) $('#t_hwD').value = nextDateOf(s) });
$('#t_hwForm').onsubmit = e => { e.preventDefault(); const s = $('#t_hwS').value.trim(), d = $('#t_hwD').value, t = $('#t_hwT').value.trim(), test = $('#t_hwTest').checked; if (!s || !d || !t) return;
  if (editId) { const h = D.hw.find(x => x.id === editId); if (h) { Object.assign(h, { s, d, t }); if (test) h.test = true; else delete h.test } } else D.hw.push({ id: 't' + Date.now().toString(36), s, d, t, done: false, ...(test ? { test: true } : {}) });
  const was = !!editId; resetHwForm(); renderHW(); dirty(); toast(was ? 'Задание изменено — не забудьте сохранить' : 'Задание добавлено — не забудьте сохранить') };
$('#t_hwCancel').onclick = resetHwForm;
$('#t_hwF').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; hwF = b.dataset.f; $$('#t_hwF .t-chip').forEach(x => x.classList.toggle('on', x === b)); renderHW() };
$('#t_hwList').addEventListener('click', e => { const ed = e.target.closest('[data-ed]'), rm = e.target.closest('[data-rm]');
  if (ed) { const h = D.hw.find(x => x.id === ed.dataset.ed); if (!h) return; editId = h.id; $('#t_hwS').value = h.s; $('#t_hwD').value = h.d; $('#t_hwT').value = h.t; $('#t_hwTest').checked = !!h.test; $('#t_hwMode').textContent = 'правка задания'; $('#t_hwBtn').textContent = 'Готово'; $('#t_hwCancel').hidden = false; $('#t_hwForm').scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  if (rm) confirmBtn(rm, 'Удалить?', () => { D.hw = D.hw.filter(x => x.id !== rm.dataset.rm); if (editId === rm.dataset.rm) resetHwForm(); renderHW(); dirty() }) });

// ---------- weekly timetable ----------
function renderWeek() { $('#t_wChips').innerHTML = [1, 2, 3, 4, 5, 6].map(w => `<button class="t-chip${w === wday ? ' on' : ''}" data-w="${w}">${WS[w]}</button>`).join('');
  const L = D.week[wday] || [], bl = bellsOf(wday);
  $('#t_wList').innerHTML = L.length ? L.map((l, i) => `<div class="t-slot" data-i="${i}"><div class="t-n">${i + 1}</div><input data-f="s" list="t_subjects" placeholder="окно" value="${esc(l && l.s || '')}"><input data-f="r" placeholder="каб." value="${esc(l && l.r || '')}"><div class="t-acts"><button class="t-mini" data-mv="-1" aria-label="Выше">↑</button><button class="t-mini" data-mv="1" aria-label="Ниже">↓</button><button class="t-mini" data-x aria-label="Удалить">${I('trash')}</button></div></div>${bl[i] ? '' : `<p class="t-hint" style="margin:-4px 0 8px 30px;color:var(--gold)">Для урока ${i + 1} нет звонка — он не покажется</p>`}`).join('') : `<div class="t-empty">${I('calendar')}<b>Уроков нет</b></div>`;
  $('#t_wAdd').disabled = L.length >= bl.length }
$('#t_wChips').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { wday = +b.dataset.w; renderWeek() } };
$('#t_wList').addEventListener('input', e => { const f = e.target.dataset.f; if (!f) return; const i = +e.target.closest('[data-i]').dataset.i, L = D.week[wday]; L[i] = { ...(L[i] || {}), [f]: e.target.value.trim() }; if (!L[i].r) delete L[i].r; dirty() });
$('#t_wList').addEventListener('change', renderSubjects);
$('#t_wList').addEventListener('click', e => { const s = e.target.closest('[data-i]'); if (!s) return; const b = e.target.closest('button'); if (!b) return; const i = +s.dataset.i, L = D.week[wday];
  if (b.dataset.mv) { const j = i + +b.dataset.mv; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; renderWeek(); dirty() }
  if ('x' in b.dataset) confirmBtn(b, '?', () => { L.splice(i, 1); renderWeek(); renderSubjects(); dirty() }) });
$('#t_wAdd').onclick = () => { (D.week[wday] = D.week[wday] || []).push({ s: '' }); renderWeek(); dirty(); const ins = $$('#t_wList input[data-f=s]'); ins[ins.length - 1].focus() };

// ---------- notices ----------
function resetNote() { noteId = null; $('#t_nForm').reset(); $('#t_nMode').textContent = 'новое объявление'; $('#t_nBtn').textContent = 'Опубликовать'; $('#t_nCancel').hidden = true; $('#t_nPrev').innerHTML = '' }
const notePrev = () => { const t = $('#t_nT').value.trim(), ti = $('#t_nTitle').value.trim(); $('#t_nPrev').innerHTML = t ? `<div class="t-lbl" style="margin-top:16px">Как увидят ученики</div><div class="t-note">${ti ? `<b>${esc(ti)}</b>\n` : ''}${esc(t)}</div>` : '' };
$('#t_nT').oninput = notePrev; $('#t_nTitle').oninput = notePrev;
function renderNotes() { const t = today(), L = [...D.notices].sort((a, b) => (b.imp ? 1 : 0) - (a.imp ? 1 : 0) || String(b.at).localeCompare(String(a.at)));
  $('#t_nList').innerHTML = L.length ? L.map(n => { const old = n.until && n.until < t;
    return `<div class="t-item"${old ? ' style="opacity:.55"' : ''}><b>${n.imp ? I('alert') + ' ' : ''}${esc(n.title || 'Объявление')}${n.imp ? '<span class="t-tt">важное</span>' : ''}${old ? '<span class="t-tt gold">истекло</span>' : ''}</b><div class="t-acts"><button class="t-mini" data-ned="${esc(n.id)}" aria-label="Изменить">${I('edit')}</button><button class="t-mini" data-nrm="${esc(n.id)}" aria-label="Удалить">${I('trash')}</button></div><p>${esc(n.t)}</p><small>${esc(n.by || '')}${n.at ? ' · ' + when(n.at) : ''}${n.until ? ' · до ' + human(n.until) : ''}</small></div>` }).join('')
    : `<div class="t-empty">${I('megaphone')}<b>Объявлений нет</b><span>Напишите первое — его увидят все на вкладке «Сейчас»</span></div>` }
$('#t_nForm').onsubmit = e => { e.preventDefault(); const t = $('#t_nT').value.trim(); if (!t) return;
  const n = { t, ...($('#t_nTitle').value.trim() ? { title: $('#t_nTitle').value.trim() } : {}), ...($('#t_nU').value ? { until: $('#t_nU').value } : {}), ...($('#t_nImp').checked ? { imp: true } : {}) };
  if (noteId) { const o = D.notices.find(x => x.id === noteId); if (o) { delete o.title; delete o.until; delete o.imp; Object.assign(o, n, { at: stamp(), by: AUTH.name }) } }
  else D.notices.unshift({ id: uid('n'), ...n, at: stamp(), by: AUTH.name });
  const was = !!noteId; resetNote(); renderNotes(); dirty(); toast(was ? 'Объявление изменено — сохраните' : 'Объявление готово — нажмите «Сохранить для всех»') };
$('#t_nCancel').onclick = resetNote;
$('#t_nList').addEventListener('click', e => { const ed = e.target.closest('[data-ned]'), rm = e.target.closest('[data-nrm]');
  if (ed) { const n = D.notices.find(x => x.id === ed.dataset.ned); if (!n) return; noteId = n.id; $('#t_nTitle').value = n.title || ''; $('#t_nT').value = n.t; $('#t_nU').value = n.until || ''; $('#t_nImp').checked = !!n.imp; $('#t_nMode').textContent = 'правка объявления'; $('#t_nBtn').textContent = 'Готово'; $('#t_nCancel').hidden = false; notePrev(); $('#t_nForm').scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  if (rm) confirmBtn(rm, 'Убрать?', () => { D.notices = D.notices.filter(x => x.id !== rm.dataset.nrm); if (noteId === rm.dataset.nrm) resetNote(); renderNotes(); dirty() }) });

// ---------- events ----------
function resetEv() { evId = null; $('#t_eForm').reset(); setKind('event'); $('#t_eMode').textContent = 'новое событие'; $('#t_eBtn').textContent = 'Добавить'; $('#t_eCancel').hidden = true }
function setKind(k) { evKind = k; $$('#t_eKinds .t-chip').forEach(b => b.classList.toggle('on', b.dataset.k === k)); if (k === 'remind' || k === 'test') $('#t_eRem').checked = true }
$('#t_eKinds').onclick = e => { const b = e.target.closest('[data-k]'); if (b) setKind(b.dataset.k) };
function renderEvents() { const t = today(), L = D.events.filter(e => e.d >= addDays(t, -1)).sort((a, b) => (a.d + (a.time || '')).localeCompare(b.d + (b.time || '')));
  $('#t_eList').innerHTML = L.length ? L.map(e => `<div class="t-item"><b>${I(KINDS[e.kind] ? KINDS[e.kind][1] : 'star')} ${esc(e.title)}<span class="t-tt${e.kind === 'test' || e.kind === 'sam' ? '' : e.kind === 'remind' ? ' blue' : ' gold'}">${KINDS[e.kind] ? KINDS[e.kind][0].toLowerCase() : 'событие'}</span></b><div class="t-acts"><button class="t-mini" data-eed="${esc(e.id)}" aria-label="Изменить">${I('edit')}</button><button class="t-mini" data-erm="${esc(e.id)}" aria-label="Удалить">${I('trash')}</button></div>${e.note ? `<p>${esc(e.note)}</p>` : ''}<small>${WD[wdOf(e.d)]}, ${human(e.d)}${e.time ? ' в ' + e.time : ''}${e.remind ? ' · напоминание включено' : ''}${e.by ? ' · ' + esc(e.by) : ''}</small></div>`).join('')
    : `<div class="t-empty">${I('calendar')}<b>Событий нет</b><span>Контрольные, экскурсии, сборы — добавьте сюда, и они появятся в календаре класса</span></div>` }
$('#t_eForm').onsubmit = e => { e.preventDefault(); const title = $('#t_eTitle').value.trim(), d = $('#t_eD').value; if (!title || !d) return;
  const ev = { title, d, kind: evKind, ...($('#t_eTime').value ? { time: $('#t_eTime').value } : {}), ...($('#t_eNote').value.trim() ? { note: $('#t_eNote').value.trim() } : {}), ...($('#t_eRem').checked ? { remind: true } : {}) };
  if (evId) { const o = D.events.find(x => x.id === evId); if (o) { for (const k of ['time', 'note', 'remind']) delete o[k]; Object.assign(o, ev) } } else D.events.push({ id: uid('e'), ...ev, by: AUTH.name, at: stamp() });
  const was = !!evId; resetEv(); renderEvents(); dirty(); toast(was ? 'Событие изменено — сохраните' : 'Событие добавлено — сохраните') };
$('#t_eCancel').onclick = resetEv;
$('#t_eList').addEventListener('click', e => { const ed = e.target.closest('[data-eed]'), rm = e.target.closest('[data-erm]');
  if (ed) { const v = D.events.find(x => x.id === ed.dataset.eed); if (!v) return; evId = v.id; setKind(v.kind || 'event'); $('#t_eTitle').value = v.title; $('#t_eD').value = v.d; $('#t_eTime').value = v.time || ''; $('#t_eNote').value = v.note || ''; $('#t_eRem').checked = !!v.remind; $('#t_eMode').textContent = 'правка события'; $('#t_eBtn').textContent = 'Готово'; $('#t_eCancel').hidden = false; $('#t_eForm').scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  if (rm) confirmBtn(rm, 'Удалить?', () => { D.events = D.events.filter(x => x.id !== rm.dataset.erm); if (evId === rm.dataset.erm) resetEv(); renderEvents(); dirty() }) });

// ---------- polls ----------
let PRES = {};
async function pollRes() { const u = D.visitsUrl, ids = (D.polls || []).map(p => p.id); if (!u || !ids.length) return; try { const j = await (await fetch(`${u}?a=results&ids=${ids.join(',')}`)).json(); if (j.ok) { PRES = j.res; renderPolls(true) } } catch (e) {} }
function renderPolls(noFetch) { const L = [...(D.polls || [])].reverse();
  $('#t_pList').innerHTML = L.length ? L.map(p => { const r = PRES[p.id] || {}, tot = Object.values(r).reduce((a, b) => a + b, 0);
    return `<div class="t-item"><b>${esc(p.q)}</b><div class="t-acts"><button class="t-mini" data-prm="${esc(p.id)}" aria-label="Удалить">${I('trash')}</button></div><p>${p.opts.map((o, i) => `${esc(o)} — ${r[i] || 0}${tot ? ` (${Math.round((r[i] || 0) / tot * 100)}%)` : ''}`).join('\n')}</p><small>${tot} голосов${p.until ? ' · до ' + human(p.until) : ''}${D.visitsUrl ? '' : ' · сервер голосования не подключён'}</small></div>` }).join('')
    : `<div class="t-empty">${I('list')}<b>Опросов нет</b><span>Создайте первый — он появится у всех на «Сейчас»</span></div>`;
  if (!noFetch) pollRes() }
$('#t_pForm').onsubmit = e => { e.preventDefault(); const q = $('#t_pQ').value.trim(), opts = $('#t_pO').value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 6);
  if (!q || opts.length < 2) return toast('Нужен вопрос и минимум 2 варианта', 1);
  D.polls.push({ id: 'p' + Date.now().toString(36), q, opts, ...($('#t_pU').value ? { until: $('#t_pU').value } : {}), at: stamp(), by: AUTH.name }); $('#t_pForm').reset(); renderPolls(true); dirty(); toast('Опрос готов — нажмите «Сохранить для всех»') };
$('#t_pList').addEventListener('click', e => { const b = e.target.closest('[data-prm]'); if (b) confirmBtn(b, 'Удалить?', () => { D.polls = D.polls.filter(p => p.id !== b.dataset.prm); renderPolls(true); dirty() }) });

// ---------- duty ----------
function dutyOn(d) { const Y = D.duty; if (!Y || !(Y.names || []).length) return null; if (Y.over && Y.over[d]) return Y.over[d]; if (!baseLessons(d).length) return [];
  const per = Math.max(1, Math.min(4, +Y.per || 2)), st = Y.start || d; let k = 0; if (d >= st) { for (let x = st; x < d; x = addDays(x, 1)) if (baseLessons(x).length) k++ } else { for (let x = d; x < st; x = addDays(x, 1)) if (baseLessons(x).length) k-- }
  const n = Y.names.length, out = []; for (let i = 0; i < Math.min(per, n); i++) out.push(Y.names[(((k * per + i) % n) + n) % n]); return out }
function renderDutyP() { const Y = D.duty || {}; $('#t_yN').value = (Y.names || []).join('\n'); $('#t_yP').value = Y.per || 2; $('#t_yS').value = Y.start || today();
  const rows = []; let d = today(); for (let i = 0; rows.length < 8 && i < 20; i++, d = addDays(d, 1)) { const a = dutyOn(d); if (a && a.length) rows.push(`<div class="t-item"><b>${WD[wdOf(d)]}, ${human(d)}${Y.over && Y.over[d] ? '<span class="t-tt gold">замена</span>' : ''}</b><div class="t-acts">${Y.over && Y.over[d] ? `<button class="t-mini" data-yrm="${d}">${I('x')} убрать замену</button>` : ''}</div><p>${a.map(esc).join(', ')}</p></div>`) }
  $('#t_yPrev').innerHTML = rows.join('') || `<div class="t-empty">${I('users')}<b>Дежурство в столовой не задано</b><span>Впишите имена по очереди</span></div>` }
$('#t_yForm').onsubmit = e => { e.preventDefault(); const names = $('#t_yN').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (!names.length) { delete D.duty } else D.duty = { names, per: Math.max(1, Math.min(4, +$('#t_yP').value || 2)), start: $('#t_yS').value || today(), ...(D.duty && D.duty.over ? { over: D.duty.over } : {}) };
  renderDutyP(); dirty(); toast('График обновлён — сохраните') };
$('#t_yOB').onclick = () => { const d = $('#t_yOD').value, n = $('#t_yON').value.split(',').map(s => s.trim()).filter(Boolean); if (!d || !n.length) return toast('Укажите день и кто дежурит', 1); if (!D.duty) return toast('Сначала задайте график', 1);
  D.duty.over = { ...(D.duty.over || {}), [d]: n }; $('#t_yON').value = ''; renderDutyP(); dirty() };
$('#t_yPrev').addEventListener('click', e => { const b = e.target.closest('[data-yrm]'); if (!b) return; delete D.duty.over[b.dataset.yrm]; renderDutyP(); dirty() });

// ---------- history ----------
function renderLog() { if (!D) return; const L = (D.log || []).filter(l => !logMine || l.by === AUTH.name);
  $('#t_logList').innerHTML = L.length ? L.slice(0, 60).map(l => `<div class="t-log"><div class="av${l.role === 'teacher' ? '' : ' st'}">${esc(((l.by || '?').trim()[0] || '?').toUpperCase())}</div><div><b>${esc(l.by || '—')}</b> <small>${l.role === 'teacher' ? 'учитель' : 'староста'} · ${when(l.at)}</small><span>${esc(l.act)}</span></div></div>`).join('')
    : `<div class="t-empty">${I('history')}<b>Пока пусто</b><span>Здесь появятся сохранённые изменения</span></div>` }
$('#t_lF').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; logMine = b.dataset.m === '1'; $$('#t_lF .t-chip').forEach(x => x.classList.toggle('on', x === b)); renderLog() };

// ---------- shell ----------
const VIEWS = [['day', 'changes', 'Изменения', 'refresh'], ['hw', 'hw', 'Домашка', 'book'], ['notes', 'notices', 'Объявления', 'megaphone'], ['events', 'events', 'События', 'calendar'], ['polls', 'notices', 'Опросы', 'list'], ['duty', 'changes', 'Столовая', 'users'], ['week', 'week', 'Расписание', 'week'], ['log', null, 'История', 'history']];
function buildTabs() { const V = VIEWS.filter(v => !v[1] || can(v[1]));
  $('#t_tabs').innerHTML = V.map((v, i) => `<button data-v="${v[0]}"${i === 0 ? ' class="on"' : ''}>${I(v[3])} ${v[2]}</button>`).join('');
  $$('.tview').forEach(x => x.classList.toggle('on', x.id === 't_v-' + V[0][0])) }
$('#t_tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('#t_tabs button').forEach(x => x.classList.toggle('on', x === b)); $$('.tview').forEach(v => v.classList.toggle('on', v.id === 't_v-' + b.dataset.v)); b.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' }) };
function renderAll() { renderSubjects(); if (can('changes')) renderDay(); if (can('hw')) renderHW(); if (can('week')) renderWeek(); if (can('notices')) renderNotes(); if (can('events')) renderEvents(); if (can('notices')) renderPolls(); if (can('changes')) renderDutyP(); renderLog(); renderUpd() }
async function reload() { await pull(); renderAll(); dirty() }
function setUI() { const on = !!(AUTH && AUTH.token); tab.hidden = !on; document.getElementById('tabs').classList.toggle('t5', on);
  if (on) { const t = AUTH.role === 'teacher' || isAdm(); tab.innerHTML = `${I(t ? 'edit' : 'shield', 'tic')}<span>${isAdm() ? 'Панель' : t ? 'Учитель' : 'Староста'}</span>`;
    $('#t_kick').textContent = t ? 'староста // учитель' : 'староста // панель старосты'; $('#t_ttl').textContent = t ? 'Панель' : 'Староста';
    $('#t_role').innerHTML = `${I(t ? 'edit' : 'shield')} ${esc(AUTH.name)} · ${isAdm() ? 'полный доступ' : t ? 'учитель' : 'староста'}`; buildTabs() }
  if (link) link.innerHTML = on ? `${I(AUTH.role === 'teacher' ? 'edit' : 'shield')} Открыть панель` : `${I('lock')} Вход по коду (учитель, староста)` }
async function open() { if (!AUTH) return openLogin(); if (loaded) return; loaded = true;
  day = today(); if (wdOf(day) === 7) day = addDays(day, 1); wday = Math.min(wdOf(day), 6);
  try { await reload() } catch (e) { loaded = false; if (e.message === 'auth') { toast('Ключ больше не работает — нужен новый', 1); logout() } else $('#t_upd').textContent = 'Не удалось загрузить. Проверьте интернет и откройте вкладку снова.' } }
function logout(silent) { try { localStorage.removeItem(KEY) } catch (e) {} AUTH = null; D = null; ORIG = ''; loaded = false; $('#t_save').classList.remove('show'); setUI(); if (!silent && window.siteGo) window.siteGo('me') }
$('#t_logout').onclick = () => { if (isDirty() && !confirm('Есть несохранённые изменения. Всё равно выйти?')) return; logout() };

// ---------- login: name + personal code ----------
const enc = new TextEncoder(), ub = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const normName = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
async function unlock(name, code) { if (!window.crypto || !crypto.subtle) throw new Error('insecure');
  const r = await fetch('teacher.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('nofile');
  const T = await r.json(), base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']); let nameMiss = false;
  for (const e of T.entries || []) { try { const k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: ub(e.salt), iterations: T.iter || 600000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const P = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub(e.iv) }, k, ub(e.ct))));
    if (normName(P.name) === normName(name)) return P; nameMiss = true } catch (x) {} }
  throw new Error(nameMiss ? 'name' : 'code') }
function openLogin() { if (window.siteHello) window.siteHello('teacher') }
const lf = document.getElementById('t_loginForm');
if (lf) lf.onsubmit = async e => { e.preventDefault(); const name = $('#t_lName').value.trim(), code = $('#t_lCode').value, err = $('#t_lErr'), btn = $('#t_lBtn'); if (!name || !code) return;
  err.textContent = ''; btn.disabled = true; btn.textContent = 'Проверяю…';
  try { const P = await unlock(name, code); AUTH = norm({ name: P.name, token: P.token, role: P.role, perms: P.perms }); try { localStorage.setItem(KEY, JSON.stringify(AUTH)) } catch (x) {}
    $('#t_lCode').value = ''; if (window.siteSetName) window.siteSetName(P.name); if (window.siteCloseHello) window.siteCloseHello(); loaded = false; setUI();
    if (window.siteGo) window.siteGo('teach'); toast(`Здравствуйте, ${P.name}!`) }
  catch (x) { err.textContent = x.message === 'insecure' ? 'Откройте сайт по адресу https://stepixland.ru' : x.message === 'name' ? 'Код верный, но имя не совпадает — проверьте написание.' : x.message === 'nofile' ? 'Вход по коду ещё не настроен — обратитесь к старосте сайта.' : x.message === 'code' ? 'Неверное имя или код.' : 'Нет связи. Проверьте интернет.' }
  btn.disabled = false; btn.textContent = 'Войти' };
if (link) link.onclick = () => { if (AUTH) window.siteGo && window.siteGo('teach'); else openLogin() };

window.Teacher = { open, openLogin, logout: () => logout(true), isOn: () => !!AUTH, role: () => AUTH && AUTH.role };
setUI();
if (/[?&]teacher\b/.test(location.search)) { history.replaceState(null, '', location.pathname); if (AUTH) window.siteGo && window.siteGo('teach'); else openLogin() }
})();
