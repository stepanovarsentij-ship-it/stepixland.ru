/* Панель учителя внутри сайта. Видна только на устройстве, где вошли с ключом.
   Ключ хранится только в этом браузере (localStorage), правки сохраняются в data.json через GitHub API. */
(() => {
const REPO='stepanovarsentij-ship-it/stepixland.ru',FILE='data.json',KEY='starosta_admin',TZ='Europe/Moscow';
const API=`https://api.github.com/repos/${REPO}/contents/${FILE}`;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WD=['','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'],WS=['','Пн','Вт','Ср','Чт','Пт','Сб'];
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
let AUTH=null,D=null,ORIG='',SHA='',day='',wday=1,hwF='up',editId=null,loaded=false;
try{AUTH=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}

// ---------- styles ----------
const css=document.createElement('style');css.textContent=`
#v-teach .t-sub{color:var(--soft);margin:-8px 0 14px;font-size:14px}
#v-teach input,#v-teach textarea,.t-in{width:100%;background:#0f0f12;border:1px solid var(--line);border-radius:14px;padding:12px 14px;outline:none;color:var(--ink);font:inherit;transition:border-color .25s}
#v-teach input:focus,#v-teach textarea:focus,.t-in:focus{border-color:rgba(255,59,71,.6)}
#v-teach textarea{min-height:84px;resize:vertical}
.t-lbl{display:block;font-size:12px;font-weight:700;color:var(--soft);text-transform:uppercase;letter-spacing:.06em;margin:12px 0 6px}.t-lbl:first-child{margin-top:0}
.t-row{display:flex;gap:8px;align-items:center}.t-row>*{flex:1}
.t-ghost{border:1px solid var(--line);background:transparent;border-radius:14px;padding:11px 14px;font-weight:700;color:var(--ink);transition:transform .3s var(--spring)}
.t-ghost:active,.t-chip:active,.t-mini:active{transform:scale(.95)}
.t-tabs{display:flex;gap:4px;overflow-x:auto;padding:4px;background:var(--card);border:1px solid var(--line);border-radius:18px;margin:0 0 14px;scrollbar-width:none}
.t-tabs button{flex:1 0 auto;border:0;background:transparent;border-radius:14px;padding:10px 10px;font-weight:700;font-size:14px;color:var(--soft);transition:background .3s,color .3s}
.t-tabs button.on{background:var(--red);color:#fff;box-shadow:0 6px 20px -8px var(--red)}
.t-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
.t-chip{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:8px 14px;font-weight:700;font-size:14px;color:var(--ink);transition:transform .3s var(--spring),background .3s}
.t-chip.on{background:#fff;color:#111}
.tview{display:none}.tview.on{display:block;animation:tIn .45s var(--ease) both}@keyframes tIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.t-les{display:grid;gap:10px}
.t-lhead{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.t-lhead b{font-weight:800}.t-lhead small{color:var(--soft);white-space:nowrap}
.t-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:#0f0f12;border:1px solid var(--line);border-radius:14px;padding:3px}
.t-seg button{border:0;background:transparent;border-radius:11px;padding:8px 2px;font-size:13px;font-weight:700;color:var(--soft);transition:background .25s,color .25s}
.t-seg button.on{background:var(--card2);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line)}
.t-seg button.on[data-t=cancel]{background:rgba(255,59,71,.18);color:#ff8a92}
.t-seg button.on[data-t=replace]{background:rgba(245,199,106,.16);color:var(--gold)}
.t-seg button.on[data-t=room]{background:rgba(90,169,255,.16);color:#8cc4ff}
.t-mark{display:inline-block;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;margin-left:6px;background:rgba(245,199,106,.16);color:var(--gold);vertical-align:2px}
.t-hwi{display:grid;grid-template-columns:1fr auto;gap:4px 10px;padding:12px 0;border-top:1px solid var(--line)}.t-hwi:first-of-type{border-top:0;padding-top:0}
.t-hwi b{font-weight:800}.t-hwi p{grid-column:1/-1;margin:0;color:#d7d7de;font-size:15px;white-space:pre-wrap}
.t-acts{display:flex;gap:6px}
.t-check{display:flex;gap:12px;align-items:flex-start;margin-top:14px;padding:12px;border-radius:14px;border:1px solid var(--line);background:#0f0f12;cursor:pointer}
#v-teach .t-check input{width:22px;height:22px;min-height:0;padding:0;margin:1px 0 0;accent-color:var(--red);flex:none}
.t-check b{display:block;font-weight:800;font-size:14px}.t-check small{color:var(--soft);font-size:12px}
.t-tt{display:inline-block;background:rgba(255,59,71,.16);color:#ff8a92;border-radius:8px;padding:1px 8px;font-size:11px;font-weight:800;margin-left:6px;vertical-align:2px}
.t-mini{border:1px solid var(--line);background:#0f0f12;border-radius:10px;padding:5px 10px;font-size:13px;font-weight:700;color:var(--ink);transition:transform .3s var(--spring),background .25s}
.t-mini.warn{background:var(--red);border-color:var(--red);color:#fff}
.t-dayh{font:800 12px/1 Unbounded,sans-serif;color:var(--soft);margin:18px 0 10px;letter-spacing:.06em}
.t-slot{display:grid;grid-template-columns:24px 1fr 76px;grid-template-areas:"n s r" ". a a";gap:6px;align-items:center;margin:0 0 12px;padding:0 0 12px;border-bottom:1px solid var(--line)}
.t-slot:last-of-type{border-bottom:0}.t-slot .t-n{grid-area:n;font-weight:800;color:var(--soft);text-align:center}.t-slot [data-f=s]{grid-area:s}.t-slot [data-f=r]{grid-area:r}.t-slot .t-acts{grid-area:a;justify-content:flex-end}
#v-teach .t-slot input{padding:10px 12px}
.t-hint{color:var(--soft);font-size:13px;margin:8px 0 0}
.t-note{border-left:3px solid var(--red);padding:12px 14px;background:rgba(255,59,71,.08);border-radius:0 14px 14px 0;margin:10px 0 0;white-space:pre-wrap}
.t-save{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 76px);transform:translate(-50%,calc(100% + 100px));width:min(600px,calc(100% - 24px));display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:12px;background:rgba(24,24,28,.94);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid var(--line);border-radius:20px;box-shadow:0 20px 50px -20px #000;transition:transform .55s var(--spring);z-index:15}
.t-save.show{transform:translate(-50%,0)}
.t-save span{flex:1 0 100%;font-size:13px;font-weight:700;color:var(--soft);padding:0 4px}.t-save .t-ghost{flex:0 0 auto}.t-save .btn{flex:1}
.t-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 14px);transform:translate(-50%,-200%);background:#fff;color:#111;font-weight:800;padding:10px 16px;border-radius:14px;transition:transform .5s var(--spring);z-index:40;max-width:calc(100% - 24px);text-align:center}
.t-toast.show{transform:translate(-50%,0)}.t-toast.err{background:var(--red);color:#fff}
.tlink{display:block;margin:14px auto 0;border:0;background:none;color:var(--soft);font-size:13px;font-weight:700;text-decoration:underline;text-underline-offset:3px}
.tabs button[hidden]{display:none}
.tabs.t5{grid-template-columns:repeat(5,1fr)}`;
document.head.appendChild(css);

// ---------- markup ----------
const sec=document.createElement('section');sec.className='view';sec.id='v-teach';
sec.innerHTML=`<div class="kick">староста // учитель</div><div class="ttl">Панель</div><div class="slider"></div>
<p class="t-sub" id="t_upd">Загружаю…</p>
<nav class="t-tabs" id="t_tabs"><button class="on" data-v="day">Изменения</button><button data-v="hw">Домашка</button><button data-v="week">Расписание</button><button data-v="note">Объявление</button></nav>
<div><div class="tview on" id="t_v-day">
  <div class="t-chips" id="t_dChips"></div>
  <div class="card" style="padding:12px 16px"><label class="t-lbl" for="t_dDate">Или выберите дату</label><input type="date" id="t_dDate"></div>
  <div class="t-dayh" id="t_dTitle"></div><div id="t_dList"></div>
  <div class="t-row" style="margin-top:4px"><button class="t-ghost" id="t_dAdd">+ Доп. урок</button><button class="t-ghost" id="t_dReset">Сбросить день</button></div>
  <p class="t-hint">«Замена» — другой предмет вместо урока. «Кабинет» — урок тот же, но в другом кабинете. Действует только в выбранный день.</p>
</div>
<div class="tview" id="t_v-hw">
  <form class="card" id="t_hwForm"><div class="kick" id="t_hwMode" style="margin-bottom:12px">новое задание</div>
    <label class="t-lbl" for="t_hwS">Предмет</label><input id="t_hwS" list="t_subjects" required autocomplete="off">
    <label class="t-lbl" for="t_hwD">К какому дню</label><input id="t_hwD" type="date" required>
    <label class="t-lbl" for="t_hwT">Задание</label><textarea id="t_hwT" required placeholder="Например: §12, упр. 3–5"></textarea>
    <label class="t-check"><input type="checkbox" id="t_hwTest"><span><b>Контрольная / проверочная</b><small>У учеников появится отсчёт и напоминание накануне в 19:00</small></span></label>
    <div class="t-row" style="margin-top:12px"><button class="btn" id="t_hwBtn">Добавить</button><button type="button" class="t-ghost" id="t_hwCancel" hidden>Отмена</button></div></form>
  <div class="t-chips" id="t_hwF"><button class="t-chip on" data-f="up">Ближайшие</button><button class="t-chip" data-f="all">Все</button></div>
  <div id="t_hwList"></div>
</div>
<div class="tview" id="t_v-week">
  <div class="t-chips" id="t_wChips"></div>
  <div class="card"><div id="t_wList"></div><button class="t-ghost" id="t_wAdd" style="width:100%;margin-top:4px">+ Урок в конец дня</button>
  <p class="t-hint">Пустой предмет — «окно». Это постоянное расписание на каждую неделю; разовые замены — во вкладке «Изменения».</p></div>
</div>
<div class="tview" id="t_v-note"><div class="card">
  <label class="t-lbl" for="t_nT">Объявление для класса</label><textarea id="t_nT" placeholder="Например: завтра классный час в 14:40, каб. 305"></textarea>
  <label class="t-lbl" for="t_nU">Показывать до (включительно)</label><input id="t_nU" type="date">
  <div class="t-row" style="margin-top:12px"><button class="t-ghost" id="t_nClear">Убрать объявление</button></div>
  <p class="t-hint">Объявление появится вверху вкладки «Сейчас» у всех.</p><div id="t_nPrev"></div></div>
</div></div>
<button class="tlink" id="t_logout" style="margin-top:22px">Выйти из панели на этом телефоне</button>
<datalist id="t_subjects"></datalist>`;
document.getElementById('v-me').after(sec);

const tab=document.createElement('button');tab.dataset.v='teach';tab.id='t_tab';tab.hidden=true;
tab.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>Учитель';
document.getElementById('tabs').appendChild(tab);

const extra=document.createElement('div');
extra.innerHTML=`<div class="t-save" id="t_save"><span id="t_saveTxt"></span><button class="t-ghost" id="t_undo">Отменить</button><button class="btn" id="t_saveBtn">Сохранить для всех</button></div>
<div class="t-toast" id="t_toast"></div>`;
document.body.append(...extra.children);

const link=document.getElementById('teacherLink');

// ---------- helpers ----------
const today=()=>{const p={};for(const x of new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()))p[x.type]=x.value;return`${p.year}-${p.month}-${p.day}`};
const addDays=(ds,n)=>{const d=new Date(ds+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const wdOf=ds=>{const w=new Date(ds+'T12:00:00Z').getUTCDay();return w===0?7:w};
const human=ds=>{const[,m,d]=ds.split('-').map(Number);return`${d} ${MON[m-1]}`};
const bellsOf=wd=>(D.dayBells&&D.dayBells[wd])||D.bells;
function toast(t,err){const el=$('#t_toast');el.textContent=t;el.className='t-toast show'+(err?' err':'');clearTimeout(toast.t);toast.t=setTimeout(()=>el.className='t-toast'+(err?' err':''),3200)}

// ---------- GitHub ----------
const b64enc=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=0x8000)o+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(o)};
const b64dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const hdr=()=>({Authorization:'Bearer '+AUTH.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'});
async function pull(){const r=await fetch(API+'?ref=main&t='+Date.now(),{headers:hdr(),cache:'no-store'});
  if(r.status===401)throw new Error('auth');if(!r.ok)throw new Error('http '+r.status);
  const j=await r.json();SHA=j.sha;D=JSON.parse(b64dec(j.content));D.changes=D.changes||[];D.hw=D.hw||[];D.week=D.week||{};ORIG=JSON.stringify(D)}
async function push(){const t=today();D.changes=D.changes.filter(c=>c.d>=addDays(t,-14));D.hw=D.hw.filter(h=>h.d>=addDays(t,-60));
  if(D.notice&&(!D.notice.t||(D.notice.until&&D.notice.until<t)))delete D.notice;
  const p={};for(const x of new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date()))p[x.type]=x.value;
  D.updated=`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}+03:00`;
  const r=await fetch(API,{method:'PUT',headers:{...hdr(),'Content-Type':'application/json'},body:JSON.stringify({message:`Панель учителя: ${summary()} (${AUTH.name})`,content:b64enc(JSON.stringify(D,null,1)+'\n'),sha:SHA,branch:'main'})});
  if(r.status===409||r.status===422)throw new Error('conflict');if(r.status===401||r.status===403)throw new Error('auth');if(!r.ok)throw new Error('http '+r.status);
  const j=await r.json();SHA=j.content.sha;ORIG=JSON.stringify(D)}
function summary(){let o={};try{o=JSON.parse(ORIG)}catch(e){}const k=[];
  if(JSON.stringify(o.changes)!==JSON.stringify(D.changes))k.push('изменения в расписании');if(JSON.stringify(o.hw)!==JSON.stringify(D.hw))k.push('домашка');
  if(JSON.stringify(o.week)!==JSON.stringify(D.week))k.push('расписание недели');if(JSON.stringify(o.notice)!==JSON.stringify(D.notice))k.push('объявление');return k.join(', ')||'правки'}
const isDirty=()=>!!D&&JSON.stringify(D)!==ORIG;
function dirty(){const d=isDirty();$('#t_save').classList.toggle('show',d);if(d)$('#t_saveTxt').textContent='Не сохранено · '+summary();return d}
$('#t_saveBtn').onclick=async()=>{const b=$('#t_saveBtn');b.disabled=true;b.textContent='Сохраняю…';
  try{await push();dirty();renderUpd();if(window.siteApply)window.siteApply(JSON.parse(ORIG));toast('Сохранено! У всех обновится через 1–2 минуты')}
  catch(e){if(e.message==='conflict'){toast('Данные успели измениться — обновил, повторите правку',1);await reload()}
    else if(e.message==='auth')toast('Ключ не подходит или истёк — нужен новый',1);else toast('Не получилось сохранить: нет сети?',1)}
  b.disabled=false;b.textContent='Сохранить для всех'};
$('#t_undo').onclick=()=>{D=JSON.parse(ORIG);resetHwForm();renderAll();dirty()};
addEventListener('beforeunload',e=>{if(isDirty()){e.preventDefault();e.returnValue=''}});
function renderUpd(){const u=D.updated?new Date(D.updated):null;$('#t_upd').textContent=`${AUTH.name} · `+(u?`последнее сохранение ${u.toLocaleString('ru-RU',{timeZone:TZ,day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}`:'')}

// ---------- subjects ----------
const subjects=()=>[...new Set(Object.values(D.week).flat().map(l=>l&&l.s).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ru'));
const renderSubjects=()=>{$('#t_subjects').innerHTML=subjects().map(s=>`<option value="${esc(s)}">`).join('')};

// ---------- changes for a day ----------
function baseLessons(ds){const wd=wdOf(ds),base=D.week[wd]||[],bl=bellsOf(wd),out=[];
  for(let i=0;i<Math.max(base.length,bl.length);i++){const b=base[i];if(b&&b.s&&bl[i])out.push({n:i+1,s:b.s,r:b.r||''})}return out}
function renderDay(){const t=today(),opts=[[t,'Сегодня'],[addDays(t,1),'Завтра']];for(let i=2;i<8;i++){const d=addDays(t,i);if(wdOf(d)!==7)opts.push([d,WS[wdOf(d)]+' '+(+d.slice(8))])}
  $('#t_dChips').innerHTML=opts.map(([d,l])=>`<button class="t-chip${d===day?' on':''}" data-d="${d}">${l}</button>`).join('');
  $('#t_dDate').value=day;const wd=wdOf(day),bl=bellsOf(wd);$('#t_dTitle').textContent=`${WD[wd]}, ${human(day)}`.toUpperCase();
  const base=baseLessons(day),ch=D.changes.filter(c=>c.d===day),extra=ch.filter(c=>!base.some(b=>b.n===c.n)).sort((a,b)=>a.n-b.n);
  if(!base.length&&!extra.length){$('#t_dList').innerHTML='<div class="card"><p class="t-hint" style="margin:0">По расписанию уроков нет. Можно добавить дополнительный урок.</p></div>';return}
  const card=(l,c,isExtra)=>{const t=c?c.t:'',st=bl[l.n-1]?bl[l.n-1][0]:'';
    return `<div class="card t-les" data-n="${l.n}"><div class="t-lhead"><b>${l.n}. ${esc(isExtra?'Дополнительный урок':l.s)}${l.r&&!isExtra?` · каб. ${esc(l.r)}`:''}${t&&!isExtra?`<span class="t-mark">${t==='cancel'?'отменён':t==='room'?'кабинет':'замена'}</span>`:''}</b><small>${st}</small></div>
    ${isExtra?'':`<div class="t-seg">${[['','Обычно'],['cancel','Отмена'],['replace','Замена'],['room','Кабинет']].map(([v,n])=>`<button type="button" data-t="${v}" class="${t===v?'on':''}">${n}</button>`).join('')}</div>`}
    ${t==='replace'?`<div class="t-row"><input data-f="s" list="t_subjects" placeholder="Какой предмет" value="${esc(c.s||'')}"><input data-f="r" placeholder="Каб." value="${esc(c.r||'')}" style="flex:0 0 90px"></div>`:''}
    ${t==='room'?`<input data-f="r" placeholder="Новый кабинет" value="${esc(c.r||'')}">`:''}
    ${isExtra?`<button type="button" class="t-mini" data-del="${l.n}" style="justify-self:start">Убрать урок</button>`:''}</div>`};
  $('#t_dList').innerHTML=base.map(l=>card(l,ch.find(c=>c.n===l.n),false)).join('')+extra.map(c=>card({n:c.n},c,true)).join('')}
function setChange(n,patch){let c=D.changes.find(c=>c.d===day&&c.n===n);
  if(patch===null){D.changes=D.changes.filter(x=>x!==c);return}
  if(!c){c={d:day,n};D.changes.push(c)}Object.assign(c,patch);for(const k of Object.keys(c))if(c[k]===''||c[k]==null)delete c[k];
  if(c.t!=='replace')delete c.s;if(c.t==='cancel')delete c.r}
$('#t_dChips').onclick=e=>{const b=e.target.closest('[data-d]');if(b){day=b.dataset.d;renderDay()}};
$('#t_dDate').onchange=e=>{if(e.target.value){day=e.target.value;renderDay()}};
$('#t_dList').addEventListener('click',e=>{const cd=e.target.closest('[data-n]');if(!cd)return;const n=+cd.dataset.n;
  const sb=e.target.closest('.t-seg button');if(sb){const t=sb.dataset.t;setChange(n,t?{t}:null);renderDay();dirty();const f=$(`#t_dList [data-n="${n}"] input`);if(f)f.focus()}
  if(e.target.closest('[data-del]')){setChange(n,null);renderDay();dirty()}});
$('#t_dList').addEventListener('input',e=>{const f=e.target.dataset.f;if(!f)return;setChange(+e.target.closest('[data-n]').dataset.n,{[f]:e.target.value.trim()});dirty()});
$('#t_dAdd').onclick=()=>{const bl=bellsOf(wdOf(day)),used=new Set([...baseLessons(day).map(l=>l.n),...D.changes.filter(c=>c.d===day).map(c=>c.n)]);
  let n=1;while(used.has(n))n++;if(n>bl.length){toast('На этот день больше нет звонков',1);return}
  D.changes.push({d:day,n,t:'replace'});renderDay();dirty();const f=$(`#t_dList [data-n="${n}"] input`);if(f)f.focus()};
$('#t_dReset').onclick=()=>{D.changes=D.changes.filter(c=>c.d!==day);renderDay();dirty()};

// ---------- homework ----------
function nextDateOf(s){const t=today();for(let i=1;i<15;i++){const d=addDays(t,i);if(baseLessons(d).some(l=>l.s.toLowerCase()===s.toLowerCase()))return d}return addDays(t,1)}
function resetHwForm(){editId=null;$('#t_hwForm').reset();$('#t_hwTest').checked=false;$('#t_hwMode').textContent='новое задание';$('#t_hwBtn').textContent='Добавить';$('#t_hwCancel').hidden=true}
function renderHW(){const t=today(),items=D.hw.filter(h=>hwF==='all'||h.d>=t).sort((a,b)=>a.d.localeCompare(b.d)||a.s.localeCompare(b.s,'ru'));
  if(!items.length){$('#t_hwList').innerHTML='<div class="card"><p class="t-hint" style="margin:0">Пока нет заданий.</p></div>';return}
  const g={};items.forEach(h=>(g[h.d]=g[h.d]||[]).push(h));
  $('#t_hwList').innerHTML=Object.entries(g).map(([d,a])=>`<div class="t-dayh">${(WD[wdOf(d)]+', '+human(d)).toUpperCase()}</div><div class="card">${a.map(h=>`<div class="t-hwi"><b>${esc(h.s)}${h.test?'<span class="t-tt">контрольная</span>':''}</b><div class="t-acts"><button class="t-mini" data-ed="${esc(h.id)}">Изменить</button><button class="t-mini" data-rm="${esc(h.id)}">Удалить</button></div><p>${esc(h.t)}</p></div>`).join('')}</div>`).join('')}
$('#t_hwS').addEventListener('change',()=>{const s=$('#t_hwS').value.trim();if(s&&!editId)$('#t_hwD').value=nextDateOf(s)});
$('#t_hwForm').onsubmit=e=>{e.preventDefault();const s=$('#t_hwS').value.trim(),d=$('#t_hwD').value,t=$('#t_hwT').value.trim(),test=$('#t_hwTest').checked;if(!s||!d||!t)return;
  if(editId){const h=D.hw.find(x=>x.id===editId);if(h){Object.assign(h,{s,d,t});if(test)h.test=true;else delete h.test}}else D.hw.push({id:'t'+Date.now().toString(36),s,d,t,done:false,...(test?{test:true}:{})});
  const was=!!editId;resetHwForm();renderHW();dirty();toast(was?'Задание изменено — не забудьте сохранить':'Задание добавлено — не забудьте сохранить')};
$('#t_hwCancel').onclick=resetHwForm;
$('#t_hwF').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;hwF=b.dataset.f;$$('#t_hwF .t-chip').forEach(x=>x.classList.toggle('on',x===b));renderHW()};
$('#t_hwList').addEventListener('click',e=>{const ed=e.target.dataset.ed,rm=e.target.dataset.rm;
  if(ed){const h=D.hw.find(x=>x.id===ed);if(!h)return;editId=ed;$('#t_hwS').value=h.s;$('#t_hwD').value=h.d;$('#t_hwT').value=h.t;$('#t_hwTest').checked=!!h.test;$('#t_hwMode').textContent='правка задания';$('#t_hwBtn').textContent='Готово';$('#t_hwCancel').hidden=false;$('#t_hwForm').scrollIntoView({behavior:'smooth',block:'start'})}
  if(rm){const b=e.target;if(!b.classList.contains('warn')){b.classList.add('warn');b.textContent='Точно?';setTimeout(()=>{b.classList.remove('warn');b.textContent='Удалить'},3000);return}
    D.hw=D.hw.filter(x=>x.id!==rm);if(editId===rm)resetHwForm();renderHW();dirty()}});

// ---------- weekly timetable ----------
function renderWeek(){$('#t_wChips').innerHTML=[1,2,3,4,5,6].map(w=>`<button class="t-chip${w===wday?' on':''}" data-w="${w}">${WS[w]}</button>`).join('');
  const L=D.week[wday]||[],bl=bellsOf(wday);
  $('#t_wList').innerHTML=L.length?L.map((l,i)=>`<div class="t-slot" data-i="${i}"><div class="t-n">${i+1}</div><input data-f="s" list="t_subjects" placeholder="окно" value="${esc(l&&l.s||'')}"><input data-f="r" placeholder="каб." value="${esc(l&&l.r||'')}"><div class="t-acts"><button class="t-mini" data-mv="-1" aria-label="Выше">↑</button><button class="t-mini" data-mv="1" aria-label="Ниже">↓</button><button class="t-mini" data-x aria-label="Удалить">✕</button></div></div>${bl[i]?'':`<p class="t-hint" style="margin:-4px 0 8px 30px;color:var(--gold)">Для урока ${i+1} нет звонка — он не покажется</p>`}`).join(''):'<p class="t-hint" style="margin:0 0 8px">Уроков нет.</p>';
  $('#t_wAdd').disabled=L.length>=bl.length}
$('#t_wChips').onclick=e=>{const b=e.target.closest('[data-w]');if(b){wday=+b.dataset.w;renderWeek()}};
$('#t_wList').addEventListener('input',e=>{const f=e.target.dataset.f;if(!f)return;const i=+e.target.closest('[data-i]').dataset.i,L=D.week[wday];L[i]={...(L[i]||{}),[f]:e.target.value.trim()};if(!L[i].r)delete L[i].r;dirty()});
$('#t_wList').addEventListener('change',renderSubjects);
$('#t_wList').addEventListener('click',e=>{const s=e.target.closest('[data-i]');if(!s)return;const i=+s.dataset.i,L=D.week[wday],mv=e.target.dataset.mv;
  if(mv){const j=i+ +mv;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];renderWeek();dirty()}
  if('x' in e.target.dataset){L.splice(i,1);renderWeek();renderSubjects();dirty()}});
$('#t_wAdd').onclick=()=>{(D.week[wday]=D.week[wday]||[]).push({s:''});renderWeek();dirty();const ins=$$('#t_wList input[data-f=s]');ins[ins.length-1].focus()};

// ---------- notice ----------
const prev=t=>t?`<div class="t-lbl" style="margin-top:16px">Как увидят ученики</div><div class="t-note">${esc(t)}</div>`:'';
function renderNote(){const n=D.notice||{};$('#t_nT').value=n.t||'';$('#t_nU').value=n.until||'';$('#t_nPrev').innerHTML=prev(n.t)}
const setNote=()=>{const t=$('#t_nT').value.trim(),u=$('#t_nU').value;if(t)D.notice={t,...(u?{until:u}:{})};else delete D.notice;$('#t_nPrev').innerHTML=prev(t);dirty()};
$('#t_nT').oninput=setNote;$('#t_nU').onchange=setNote;$('#t_nClear').onclick=()=>{$('#t_nT').value='';$('#t_nU').value='';setNote()};

// ---------- shell ----------
$('#t_tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#t_tabs button').forEach(x=>x.classList.toggle('on',x===b));$$('.tview').forEach(v=>v.classList.toggle('on',v.id==='t_v-'+b.dataset.v))};
function renderAll(){renderSubjects();renderDay();renderHW();renderWeek();renderNote();renderUpd()}
async function reload(){await pull();renderAll();dirty()}
function setUI(){const on=!!(AUTH&&AUTH.token);tab.hidden=!on;document.getElementById('tabs').classList.toggle('t5',on);
  if(link)link.textContent=on?'Панель учителя':'Я учитель'}
async function open(){if(!AUTH)return openLogin();if(loaded)return;loaded=true;
  day=today();if(wdOf(day)===7)day=addDays(day,1);wday=Math.min(wdOf(day),6);
  try{await reload()}catch(e){loaded=false;if(e.message==='auth'){toast('Ключ больше не работает — нужен новый',1);logout()}else $('#t_upd').textContent='Не удалось загрузить. Проверьте интернет и откройте вкладку снова.'}}
function logout(){try{localStorage.removeItem(KEY)}catch(e){}AUTH=null;D=null;loaded=false;$('#t_save').classList.remove('show');setUI();if(window.siteGo)window.siteGo('me')}
$('#t_logout').onclick=()=>{if(isDirty()&&!confirm('Есть несохранённые изменения. Всё равно выйти?'))return;logout()};
// ---------- вход по имени и личному коду ----------
// teacher.json хранит ключ GitHub, зашифрованный AES-GCM ключом из личного кода (PBKDF2, 600 000 итераций).
const enc=new TextEncoder(),ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const norm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim();
async function unlock(name,code){if(!window.crypto||!crypto.subtle)throw new Error('insecure');const r=await fetch('teacher.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('nofile');
  const T=await r.json(),base=await crypto.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveKey']);let nameMiss=false;
  for(const e of T.entries||[]){try{const k=await crypto.subtle.deriveKey({name:'PBKDF2',salt:ub(e.salt),iterations:T.iter||600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['decrypt']);
    const P=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub(e.iv)},k,ub(e.ct))));
    if(norm(P.name)===norm(name))return P;nameMiss=true}catch(x){}}
  throw new Error(nameMiss?'name':'code')}
function openLogin(){if(window.siteHello)window.siteHello('teacher')}
const lf=document.getElementById('t_loginForm');
if(lf)lf.onsubmit=async e=>{e.preventDefault();const name=$('#t_lName').value.trim(),code=$('#t_lCode').value,err=$('#t_lErr'),btn=$('#t_lBtn');if(!name||!code)return;
  err.textContent='';btn.disabled=true;btn.textContent='Проверяю…';
  try{const P=await unlock(name,code);AUTH={name:P.name,token:P.token};try{localStorage.setItem(KEY,JSON.stringify(AUTH))}catch(x){}
    $('#t_lCode').value='';if(window.siteSetName)window.siteSetName(P.name);if(window.siteCloseHello)window.siteCloseHello();setUI();
    if(window.siteGo)window.siteGo('teach');toast(`Здравствуйте, ${P.name}!`)}
  catch(x){err.textContent=x.message==='name'?'Код верный, но имя не совпадает — проверьте написание.':x.message==='nofile'?'Вход для учителя ещё не настроен — обратитесь к старосте.':x.message==='insecure'?'Откройте сайт по адресу https://stepixland.ru':x.message==='code'?'Неверное имя или код.':'Нет связи. Проверьте интернет.'}
  btn.disabled=false;btn.textContent='Войти'};
if(link)link.onclick=()=>{if(AUTH)window.siteGo&&window.siteGo('teach');else openLogin()};

window.Teacher={open,openLogin};
setUI();
if(/[?&]teacher\b/.test(location.search)){history.replaceState(null,'',location.pathname);if(AUTH)window.siteGo&&window.siteGo('teach');else openLogin()}
})();
