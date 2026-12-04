/* «Погода и дорога»: погода у школы (Open-Meteo), пеший маршрут от твоей геопозиции до школы №42 (OSRM foot),
   своя лёгкая карта на тайлах OpenStreetMap и лис Стар, который топает до школы.
   Геопозиция не сохраняется на сервере: она остаётся на телефоне, а для маршрута координаты уходят в OpenStreetMap. */
(() => {
const SCHOOL = { name: 'Школа №42', addr: 'ул. Комиссара Габишева, 27а', lat: 55.7579, lon: 49.2295, approx: true };
const TZ = 'Europe/Moscow', LS = k => 'starosta_' + k;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const get = k => { try { return JSON.parse(localStorage.getItem(LS(k)) || 'null') } catch (e) { return null } };
const put = (k, v) => { try { localStorage.setItem(LS(k), JSON.stringify(v)) } catch (e) {} };
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nowHM = () => { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())) p[x.type] = x.value; return +p.hour * 60 + +p.minute };
const fmt = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') };
const plural = (n, a, b, c) => { n = Math.abs(n) % 100; const d = n % 10; return n > 10 && n < 20 ? c : d === 1 ? a : d >= 2 && d <= 4 ? b : c };

// ---------- styles ----------
const css = document.createElement('style'); css.textContent = `
.wx{position:relative;overflow:hidden;padding:0!important;border-color:rgba(140,180,255,.18)!important}
.wx .sky{position:absolute;inset:0;background:linear-gradient(180deg,#0d1a33 0%,#162a4d 55%,#1d2c47 100%)}
.wx.day .sky{background:linear-gradient(180deg,#3a6db0 0%,#7fa7d9 60%,#b9cde6 100%)}
.wx .hills{position:absolute;left:0;right:0;bottom:0;height:56px}
.wx .fl{position:absolute;top:-10px;width:4px;height:4px;border-radius:50%;background:#fff;opacity:.8;animation:wxs linear infinite}
@keyframes wxs{to{transform:translate(18px,240px)}}
.wx .in{position:relative;padding:16px;display:grid;grid-template-columns:minmax(0,1fr) 112px;gap:6px;min-height:170px}
.wx .ic{width:58px;height:58px}.wx .tmp{font:800 46px/1 Unbounded,sans-serif;letter-spacing:-.02em;text-shadow:0 4px 20px rgba(0,0,0,.35)}
.wx .ds{font-weight:800;margin-top:6px}.wx .fe{color:rgba(255,255,255,.75);font-size:13px;margin-top:2px}
.wx .fox{width:112px;height:108px;align-self:end;margin-bottom:-6px}
.wx .say{grid-column:1/-1;background:rgba(255,255,255,.95);color:#141417;font-weight:800;font-size:14px;border-radius:14px;padding:10px 12px;position:relative;margin-top:4px}
.wx .say::after{content:"";position:absolute;right:46px;top:-7px;border:8px solid transparent;border-bottom-color:rgba(255,255,255,.95);border-top:0}
.wx .chips{position:relative;display:flex;gap:6px;flex-wrap:wrap;padding:0 16px 12px}
.wx .chip{background:rgba(8,12,24,.45);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:6px 10px;font-size:12px;font-weight:700;color:#e8eefb}
.wx .chip b{font-weight:800;color:#fff}
.wx .hrs{position:relative;display:flex;gap:6px;overflow-x:auto;padding:0 16px 16px;scrollbar-width:none}
.wx .hr{flex:0 0 56px;text-align:center;background:rgba(8,12,24,.45);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:8px 2px;font-size:12px;color:#cfd9ee}
.wx .hr b{display:block;font-size:14px;color:#fff;margin-top:2px}.wx .hr svg{width:26px;height:26px;display:block;margin:4px auto 0}
.wx .hr.sch{border-color:rgba(255,59,71,.6);background:rgba(255,59,71,.18)}
.wx .upd{position:relative;padding:0 16px 12px;font-size:11px;color:rgba(255,255,255,.55)}
.road .rh{display:flex;align-items:flex-start;gap:12px}.road .rh .pin{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:rgba(255,59,71,.14);border:1px solid rgba(255,59,71,.3);flex:none}
.road .rh .pin svg{width:22px;height:22px;stroke:var(--red);fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.road .rh b{display:block;font-weight:800}.road .rh small{color:var(--soft)}
.road .big{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:14px 0 10px}
.road .big div{background:var(--card2);border:1px solid var(--line);border-radius:14px;padding:10px 6px;text-align:center;font-size:11px;color:var(--soft)}
.road .big b{display:block;font:800 19px/1.1 Unbounded,sans-serif;color:var(--ink);margin-bottom:3px}
.road .leave{border-radius:16px;padding:12px 14px;background:linear-gradient(135deg,rgba(255,59,71,.18),rgba(255,59,71,.05));border:1px solid rgba(255,59,71,.35);font-weight:700;font-size:14px;line-height:1.35}
.road .leave b{font:800 22px/1 Unbounded,sans-serif;color:#fff;margin:0 4px}
.road .leave.late{background:linear-gradient(135deg,rgba(245,199,106,.18),rgba(245,199,106,.05));border-color:rgba(245,199,106,.45)}
.road .note{font-size:12px;color:var(--soft);margin:10px 0 0;line-height:1.4}
.road .acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.road .acts a,.road .acts button{flex:1 1 auto;text-align:center;text-decoration:none;border:1px solid var(--line);background:var(--card2);color:var(--ink);border-radius:12px;padding:10px 10px;font-size:13px;font-weight:700;transition:transform .3s var(--spring)}
.road .acts .pri{background:linear-gradient(145deg,var(--red),var(--red2));border-color:transparent;color:#fff;box-shadow:0 8px 22px rgba(255,59,71,.28)}
.road .acts a:active,.road .acts button:active{transform:scale(.95)}
.trip{position:relative;height:92px;margin:14px 0 4px;border-radius:16px;overflow:hidden;background:linear-gradient(180deg,#121a2c,#1a2236)}
.trip .gnd{position:absolute;left:0;right:0;bottom:0;height:26px;background:linear-gradient(180deg,#e9f0fb,#c9d6ea)}
.trip .path{position:absolute;left:44px;right:44px;bottom:12px;height:3px;background:repeating-linear-gradient(90deg,rgba(80,100,140,.5) 0 8px,transparent 8px 14px);border-radius:2px}
.trip .hm,.trip .sc{position:absolute;bottom:20px;width:46px;height:46px}.trip .hm{left:4px}.trip .sc{right:2px;width:54px;height:54px}
.trip .walker{position:absolute;bottom:14px;left:40px;width:52px;height:40px;animation:walkx var(--dur,7s) linear infinite}
@keyframes walkx{0%{left:40px;opacity:0}6%{opacity:1}90%{opacity:1}100%{left:calc(100% - 96px);opacity:0}}
.trip .walker .bd{animation:bob .45s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-2px)}}
.trip .walker .lg{transform-box:fill-box;transform-origin:50% 0;animation:leg .45s ease-in-out infinite alternate}.trip .walker .lg2{animation-delay:-.45s}
@keyframes leg{from{transform:rotate(28deg)}to{transform:rotate(-28deg)}}
.trip .walker .tl{transform-box:fill-box;transform-origin:100% 50%;animation:tl .9s ease-in-out infinite}@keyframes tl{50%{transform:rotate(-14deg)}}
.trip .fp{position:absolute;bottom:9px;width:5px;height:3px;border-radius:50%;background:rgba(80,100,140,.35)}
.trip .tf{position:absolute;top:-6px;width:3px;height:3px;border-radius:50%;background:#fff;animation:wxs linear infinite}
.trip .lab{position:absolute;top:8px;left:12px;font:800 11px/1 Unbounded,sans-serif;color:#cfd9ee;letter-spacing:.06em}
.trip .lab2{position:absolute;top:8px;right:12px;font-size:11px;color:#cfd9ee;font-weight:700}
.rmap{position:relative;height:300px;margin-top:12px;border-radius:16px;overflow:hidden;background:#0d0f14;border:1px solid var(--line);touch-action:none;cursor:grab}
.rmap .lay{position:absolute;inset:0;will-change:transform}
.rmap .tiles img{position:absolute;width:256px;height:256px;user-select:none;-webkit-user-drag:none;filter:invert(1) hue-rotate(185deg) brightness(.92) contrast(.88) saturate(.55)}
.rmap svg.ov{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.rmap .zb{position:absolute;right:10px;top:10px;display:grid;gap:6px;z-index:2}
.rmap .zb button{width:38px;height:38px;border-radius:12px;border:1px solid var(--line);background:rgba(20,20,24,.88);color:#fff;font-size:20px;font-weight:800}
.rmap .attr{position:absolute;right:6px;bottom:4px;font-size:10px;color:#aab;background:rgba(0,0,0,.55);padding:2px 6px;border-radius:6px;z-index:2}.rmap .attr a{color:#cdd}
.rmap .ld{position:absolute;inset:0;display:grid;place-items:center;color:var(--soft);font-size:14px}
.rpulse{animation:rpulse 2s ease-out infinite}@keyframes rpulse{from{r:8;opacity:.6}to{r:26;opacity:0}}
@media (prefers-reduced-motion:reduce){.wx .fl,.trip .walker,.trip .tf,.rpulse{animation:none!important}}`;
document.head.appendChild(css);

// ---------- markup ----------
const wrap = document.createElement('div'); wrap.id = 'roadWrap';
wrap.innerHTML = `<div class="sec">Погода у школы</div><div class="card wx" id="wx"><div class="in"><div class="ld" style="grid-column:1/-1;color:#cfd9ee">Смотрю в окно…</div></div></div>
<div class="sec">Дорога в школу</div><div class="card road" id="road"></div>`;
const anchor = document.getElementById('nextWrap') || document.getElementById('testWrap');
(anchor ? anchor : document.getElementById('nowCard').parentElement).after(wrap);

// ---------- weather icons ----------
const WMO = c => c === 0 ? ['clear', 'Ясно'] : c <= 2 ? ['part', 'Переменная облачность'] : c === 3 ? ['cloud', 'Пасмурно'] : c <= 48 ? ['fog', 'Туман']
  : c <= 57 ? ['rain', 'Морось'] : c <= 67 ? ['rain', c >= 66 ? 'Ледяной дождь' : 'Дождь'] : c <= 77 ? ['snow', c === 77 ? 'Снежная крупа' : 'Снег'] : c <= 82 ? ['rain', 'Ливень']
  : c <= 86 ? ['snow', 'Снегопад'] : ['storm', 'Гроза'];
function icon(kind, day, anim = true) {
  const A = anim && !RM;
  const sun = `<g><circle cx="32" cy="26" r="10" fill="#ffd36b"/><g stroke="#ffd36b" stroke-width="3" stroke-linecap="round">${A ? '<animateTransform attributeName="transform" type="rotate" from="0 32 26" to="360 32 26" dur="14s" repeatCount="indefinite"/>' : ''}${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M32 9 v-4" transform="rotate(${a} 32 26)"/>`).join('')}</g></g>`;
  const moon = `<path d="M38 12 a14 14 0 1 0 8 24 a11 11 0 1 1 -8 -24z" fill="#e8ecff"/>`;
  const cloud = (dx = 0, op = 1, c = '#dfe7f5') => `<path transform="translate(${dx} 0)" opacity="${op}" d="M18 48 h30 a10 10 0 0 0 0 -20 a14 14 0 0 0 -27 -2 a10 10 0 0 0 -3 22z" fill="${c}"/>`;
  const flakes = [16, 28, 40].map((x, i) => `<circle cx="${x}" cy="54" r="2.4" fill="#fff">${A ? `<animate attributeName="cy" values="50;62;50" dur="${1.6 + i * .3}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="${1.6 + i * .3}s" repeatCount="indefinite"/>` : ''}</circle>`).join('');
  const drops = [18, 30, 42].map((x, i) => `<path d="M${x} 52 l-3 7" stroke="#7fb6ff" stroke-width="2.5" stroke-linecap="round">${A ? `<animateTransform attributeName="transform" type="translate" values="0 -4;0 4;0 -4" dur="${.8 + i * .15}s" repeatCount="indefinite"/>` : ''}</path>`).join('');
  const body = kind === 'clear' ? (day ? sun : moon) : kind === 'part' ? (day ? sun : moon) + cloud(4, .95) : kind === 'cloud' ? cloud(-6, .6, '#b7c3d8') + cloud(4)
    : kind === 'fog' ? cloud(0, .8) + '<g stroke="#cfd6e4" stroke-width="3" stroke-linecap="round"><path d="M12 54h40M18 60h30"/></g>' : kind === 'snow' ? cloud() + flakes
    : kind === 'storm' ? cloud(0, 1, '#9aa6bd') + '<path d="M32 48 l-6 10 h6 l-4 8 l10 -12 h-6 l4 -6z" fill="#ffd36b"/>' : cloud() + drops;
  return `<svg viewBox="0 0 64 68" aria-hidden="true">${body}</svg>`;
}

// ---------- weather ----------
let WX = get('wx');
function advice(cur) {
  const t = Math.round(cur.temperature_2m), f = Math.round(cur.apparent_temperature), w = cur.wind_speed_10m, k = WMO(cur.weather_code)[0];
  if (cur.weather_code >= 66 && cur.weather_code <= 67 || (t >= -3 && t <= 2 && (k === 'rain' || k === 'snow'))) return ['wow', 'Похоже на гололёд — иди аккуратно и не спеши!'];
  if (f <= -20) return ['wow', `Ощущается как ${f}°! Шапка, шарф, варежки — без вариантов`];
  if (k === 'snow') return ['yay', 'Идёт снег Выходи на 5 минут раньше — дорогу заметает'];
  if (k === 'storm') return ['wow', 'Гроза! Лучше переждать дома'];
  if (k === 'rain') return ['focus', t > 0 ? 'Дождь — возьми зонт' : 'Мокрый снег — обувь непромокаемую!'];
  if (w >= 9) return ['focus', `Ветер ${Math.round(w)} м/с — застегнись повыше`];
  if (t <= -10) return ['wink', `${t}° — надень шапку и шарф`];
  if (t <= 0) return ['wink', 'Морозно, но красиво. Не забудь шапку!'];
  return ['proud', 'Отличная погода для прогулки до школы!'];
}
async function loadWx(force) {
  if (!force && WX && Date.now() - WX.at < 25 * 60e3) return renderWx();
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${SCHOOL.lat}&longitude=${SCHOOL.lon}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day,snowfall,precipitation&hourly=temperature_2m,weather_code,precipitation_probability,is_day&daily=sunrise,sunset&timezone=${encodeURIComponent(TZ)}&forecast_days=2&wind_speed_unit=ms`;
    const r = await fetch(u); if (!r.ok) throw 0; WX = { at: Date.now(), d: await r.json() }; put('wx', WX);
  } catch (e) { if (!WX) { $('#wx').innerHTML = `<div class="sky"></div><div class="in"><div style="grid-column:1/-1;color:#cfd9ee">Не удалось узнать погоду — нет связи с сервисом погоды.</div></div>`; return } }
  renderWx();
}
function renderWx() {
  const d = WX.d, c = d.current, [k, desc] = WMO(c.weather_code), day = !!c.is_day, [em, say] = advice(c);
  const H = d.hourly, i0 = Math.max(0, H.time.findIndex(t => t >= c.time.slice(0, 13)));
  const nf = window.siteNextFirst ? window.siteNextFirst() : null;
  const hrs = H.time.slice(i0, i0 + 14).map((t, j) => ({ t, temp: H.temperature_2m[i0 + j], code: H.weather_code[i0 + j], pp: H.precipitation_probability[i0 + j], day: H.is_day[i0 + j] }));
  const schoolHour = nf ? `${nf.date}T${nf.st.slice(0, 2)}` : '';
  const flakes = k === 'snow' ? Array.from({ length: 26 }, (_, i) => `<i class="fl" style="left:${(i * 37) % 100}%;animation-duration:${4 + i % 5}s;animation-delay:-${(i * .7).toFixed(1)}s;width:${2 + i % 3}px;height:${2 + i % 3}px"></i>`).join('') : '';
  const sr = d.daily.sunrise[0].slice(11), ss = d.daily.sunset[0].slice(11);
  $('#wx').className = 'card wx' + (day ? ' day' : '');
  $('#wx').innerHTML = `<div class="sky"></div>${flakes}
    <svg class="hills" viewBox="0 0 400 56" preserveAspectRatio="none"><path d="M0 34 C60 14 120 40 190 24 C260 8 320 34 400 18 V56 H0Z" fill="rgba(233,240,251,.16)"/><path d="M0 44 C80 30 150 50 230 38 C300 28 350 44 400 36 V56 H0Z" fill="rgba(233,240,251,.28)"/></svg>
    <div class="in"><div><div class="ic">${icon(k, day)}</div><div class="tmp">${Math.round(c.temperature_2m) > 0 ? '+' : ''}${Math.round(c.temperature_2m)}°</div><div class="ds">${desc}</div><div class="fe">ощущается ${Math.round(c.apparent_temperature)}° · Казань, Горки</div></div>
      <div class="fox">${window.Mascot && Mascot.emote ? Mascot.emote(em) : ''}</div><div class="say">${esc(say)}</div></div>
    <div class="chips"><span class="chip">${Icon('wind')} <b>${Math.round(c.wind_speed_10m)}</b> м/с</span><span class="chip">${Icon('droplet')} <b>${c.relative_humidity_2m}</b>%</span><span class="chip">${Icon('sunrise')} ${sr}</span><span class="chip">${Icon('sunset')} ${ss}</span></div>
    <div class="hrs">${hrs.map(h => `<div class="hr${h.t === schoolHour + ':00' ? ' sch' : ''}">${h.t.slice(11, 16)}${icon(WMO(h.code)[0], !!h.day, false)}<b>${Math.round(h.temp) > 0 ? '+' : ''}${Math.round(h.temp)}°</b>${h.pp ? `<span style="font-size:10px;color:#9fc2ff">${h.pp}%</span>` : ''}</div>`).join('')}</div>
    <div class="upd">Open-Meteo · обновлено в ${new Date(WX.at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: TZ })}</div>`;
}

// ---------- school point ----------
let SP = get('school_pt');
if (window.siteSchool && window.siteSchool()) { const s = window.siteSchool(); if (s.lat && s.lon) SP = { lat: s.lat, lon: s.lon, exact: true } }
async function schoolPoint() {
  if (SP) return SP;
  const qs = ['street=27А%20улица%20Комиссара%20Габишева&city=Казань', 'q=' + encodeURIComponent('Казань, улица Комиссара Габишева, 27а')];
  for (const q of qs) {
    try { const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}&format=json&limit=1&countrycodes=ru&accept-language=ru`); const j = await r.json();
      if (j && j[0] && Math.abs(j[0].lat - 55.76) < .1 && Math.abs(j[0].lon - 49.2) < .2) { SP = { lat: +j[0].lat, lon: +j[0].lon, exact: true }; put('school_pt', SP); return SP } } catch (e) {}
  }
  return { lat: SCHOOL.lat, lon: SCHOOL.lon, exact: false };
}

// ---------- routing ----------
const hav = (a, b) => { const R = 6371e3, r = x => x * Math.PI / 180, dl = r(b.lat - a.lat), dn = r(b.lon - a.lon), h = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)) };
async function route(from, to) {
  try {
    const r = await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=full&geometries=geojson`);
    const j = await r.json(); if (j.code !== 'Ok') throw 0; const R0 = j.routes[0];
    return { dist: R0.distance, dur: Math.max(R0.duration, R0.distance / 1.25), line: R0.geometry.coordinates.map(([lon, lat]) => ({ lat, lon })), real: true };
  } catch (e) { const d = hav(from, to) * 1.35; return { dist: d, dur: d / 1.25, line: [from, to], real: false } }
}

// ---------- side-view walking fox ----------
const WALKER = `<svg viewBox="0 0 52 40" class="w"><g class="bd">
  <path class="tl" d="M14 20 C4 16 0 24 4 28 C8 31 12 27 15 24Z" fill="#e8532c"/><path d="M4 28 C2 26 2 24 4 23 C5 26 6 27 8 28Z" fill="#fffaf3"/>
  <rect class="lg" x="18" y="27" width="4" height="10" rx="2" fill="#2a1712"/><rect class="lg lg2" x="22" y="27" width="4" height="10" rx="2" fill="#3a221c"/>
  <rect class="lg lg2" x="32" y="27" width="4" height="10" rx="2" fill="#2a1712"/><rect class="lg" x="36" y="27" width="4" height="10" rx="2" fill="#3a221c"/>
  <ellipse cx="28" cy="23" rx="15" ry="8" fill="#d62536"/><path d="M20 18 h16" stroke="#8e1524" stroke-width="2"/>
  <circle cx="42" cy="13" r="8" fill="#e8532c"/><path d="M38 7 L36 0 L43 5Z M44 6 L46 -1 L49 7Z" fill="#e8532c"/><path d="M37 1.5 L36 0 L38.5 1.8Z" fill="#2a1712"/>
  <path d="M44 14 C47 13 51 14 51 16 C49 18 45 18 43 17Z" fill="#fffaf3"/><circle cx="51" cy="15.5" r="1.4" fill="#2a1712"/><circle cx="44" cy="11" r="1.5" fill="#2a1712"/>
  <path d="M34 15 C30 18 32 22 36 21" stroke="#26262e" stroke-width="2.5" fill="none"/></g></svg>`;
const HOME = `<svg viewBox="0 0 46 46"><path d="M6 22 L23 8 L40 22 V42 H6Z" fill="#2b2f3d"/><path d="M3 23 L23 6 L43 23" stroke="#e9f0fb" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="18" y="28" width="10" height="14" rx="2" fill="#ff3b47"/><rect x="10" y="26" width="6" height="6" fill="#ffd36b"/><rect x="30" y="26" width="6" height="6" fill="#ffd36b"/></svg>`;
const SCH = `<svg viewBox="0 0 54 54"><rect x="4" y="18" width="46" height="34" rx="3" fill="#3a3f52"/><path d="M27 4 L48 18 H6Z" fill="#d62536"/><rect x="22" y="36" width="10" height="16" fill="#1d2030"/><g fill="#ffd36b">${[10, 20, 34, 44].map(x => `<rect x="${x - 3}" y="24" width="6" height="7"/>`).join('')}</g><text x="27" y="16" text-anchor="middle" font-size="8" font-weight="800" fill="#fff" font-family="Unbounded,sans-serif">42</text><path d="M27 4 v-4 h8 l-2 2 l2 2 h-8" fill="#ff3b47"/></svg>`;

// ---------- tile map (own, no libraries) ----------
function TileMap(el, pts, from, to) {
  const W = () => el.clientWidth, H = () => el.clientHeight, T = 256;
  const px = (p, z) => { const s = T * 2 ** z, la = Math.max(-85, Math.min(85, p.lat)) * Math.PI / 180; return [(p.lon + 180) / 360 * s, (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * s] };
  let z = 17; const all = [...pts, from, to];
  for (; z > 10; z--) { const P = all.map(p => px(p, z)), xs = P.map(p => p[0]), ys = P.map(p => p[1]); if (Math.max(...xs) - Math.min(...xs) < W() - 70 && Math.max(...ys) - Math.min(...ys) < H() - 70) break }
  let cen = (() => { const P = all.map(p => px(p, z)); const xs = P.map(p => p[0]), ys = P.map(p => p[1]); return [(Math.max(...xs) + Math.min(...xs)) / 2 / 2 ** z, (Math.max(...ys) + Math.min(...ys)) / 2 / 2 ** z] })();
  el.innerHTML = `<div class="lay"><div class="tiles"></div><svg class="ov"></svg></div><div class="zb"><button aria-label="Приблизить">+</button><button aria-label="Отдалить">−</button></div><div class="attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a></div>`;
  const lay = el.querySelector('.lay'), tl = el.querySelector('.tiles'), ov = el.querySelector('svg.ov');
  let foxT = 0, raf = 0;
  function draw() {
    const w = W(), h = H(), cx = cen[0] * 2 ** z, cy = cen[1] * 2 ** z, ox = cx - w / 2, oy = cy - h / 2, n = 2 ** z;
    let html = '';
    for (let tx = Math.floor(ox / T); tx <= Math.floor((ox + w) / T); tx++) for (let ty = Math.floor(oy / T); ty <= Math.floor((oy + h) / T); ty++) {
      if (ty < 0 || ty >= n) continue; const wx = ((tx % n) + n) % n;
      html += `<img alt="" loading="lazy" src="https://tile.openstreetmap.org/${z}/${wx}/${ty}.png" style="left:${tx * T - ox}px;top:${ty * T - oy}px">` }
    tl.innerHTML = html;
    const P = pts.map(p => { const q = px(p, z); return [q[0] - ox, q[1] - oy] }), d = P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const a = px(from, z), b = px(to, z), A = [a[0] - ox, a[1] - oy], B = [b[0] - ox, b[1] - oy];
    ov.setAttribute('width', w); ov.setAttribute('height', h);
    ov.innerHTML = `<path d="${d}" stroke="#ff3b47" stroke-opacity=".35" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path id="rpath" d="${d}" stroke="#ff5a63" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 9"/>
      <path d="${d}" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 12" opacity=".7"/>
      <circle class="rpulse" cx="${A[0]}" cy="${A[1]}" r="8" fill="#5aa9ff"/><circle cx="${A[0]}" cy="${A[1]}" r="8" fill="#5aa9ff" stroke="#fff" stroke-width="3"/>
      <g transform="translate(${B[0]} ${B[1]})"><path d="M0 0 C-14 -16 -14 -32 0 -34 C14 -32 14 -16 0 0Z" fill="#ff3b47" stroke="#fff" stroke-width="2.5"/><text y="-19" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="Unbounded,sans-serif">42</text></g>
      <g id="mfox"><circle r="14" fill="#fff" stroke="#ff3b47" stroke-width="2.5"/><g transform="translate(-10 -9) scale(.42)"><path d="M6 14 L2 0 L18 9Z M42 14 L46 0 L30 9Z" fill="#e8532c"/><path d="M24 6 C38 6 46 16 44 26 L24 44 L4 26 C2 16 10 6 24 6Z" fill="#e8532c"/><path d="M24 22 C16 22 10 30 12 34 L24 44 L36 34 C38 30 32 22 24 22Z" fill="#fffaf3"/><circle cx="17" cy="21" r="3" fill="#2a1712"/><circle cx="31" cy="21" r="3" fill="#2a1712"/><ellipse cx="24" cy="33" rx="3.5" ry="2.5" fill="#2a1712"/></g></g>`;
    const path = ov.querySelector('#rpath'), fox = ov.querySelector('#mfox'), L = path.getTotalLength ? path.getTotalLength() : 0;
    cancelAnimationFrame(raf);
    const step = t => { if (!el.isConnected) return; if (L) { foxT = (foxT + (RM ? 0 : 1 / 600)) % 1; const q = path.getPointAtLength(L * foxT); fox.setAttribute('transform', `translate(${q.x} ${q.y})`) } raf = requestAnimationFrame(step) };
    raf = requestAnimationFrame(step);
  }
  draw();
  const zb = el.querySelectorAll('.zb button'); zb[0].onclick = e => { e.stopPropagation(); if (z < 18) { z++; draw() } }; zb[1].onclick = e => { e.stopPropagation(); if (z > 10) { z--; draw() } };
  // drag to pan
  let drag = null;
  el.addEventListener('pointerdown', e => { if (e.target.closest('.zb,.attr')) return; drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing' });
  el.addEventListener('pointermove', e => { if (!drag) return; lay.style.transform = `translate(${e.clientX - drag.x}px,${e.clientY - drag.y}px)` });
  const end = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = null; el.style.cursor = ''; lay.style.transform = ''; cen = [cen[0] - dx / 2 ** z, cen[1] - dy / 2 ** z]; if (dx || dy) draw() };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('dblclick', () => { if (z < 18) { z++; draw() } });
}

// ---------- road card ----------
let HOMEPT = get('home'), R = get('route'), busy = false;
function leaveInfo(dur) {
  const nf = window.siteNextFirst ? window.siteNextFirst() : null, walk = Math.ceil(dur / 60), m = nowHM();
  const winter = WX && WX.d && (WX.d.current.temperature_2m < -2 || WMO(WX.d.current.weather_code)[0] === 'snow') ? Math.ceil(walk * .15) : 0, total = walk + winter;
  if (!nf) return { html: `Если выйти сейчас — будешь в школе в <b>${fmt(m + total)}</b>`, walk, winter };
  const leave = Math.round(toM(nf.st) - total - 5), dayW = nf.i === 0 ? 'сегодня' : nf.i === 1 ? 'завтра' : 'в ' + nf.wd;
  const late = nf.i === 0 && m > leave;
  return { late, walk, winter, html: late ? `Чтобы успеть к ${nf.st} (${esc(nf.s)}), надо было выйти в ${fmt(leave)}. Если выйти сейчас — будешь в <b>${fmt(m + total)}</b>`
    : `Выходи ${dayW} в <b>${fmt(leave)}</b> — будешь к ${nf.st} с запасом 5 мин<br><small style="color:var(--soft)">${nf.n} урок: ${esc(nf.s)}${nf.r ? ', каб. ' + esc(nf.r) : ''}</small>` };
}
const toM = t => { const [h, m] = t.split(':'); return +h * 60 + +m };
function renderRoad(msg) {
  const el = $('#road'), sp = SP || { lat: SCHOOL.lat, lon: SCHOOL.lon };
  const ya = from => `https://yandex.ru/maps/?rtext=${from ? from.lat + ',' + from.lon : ''}~${sp.lat},${sp.lon}&rtt=pd`;
  const head = `<div class="rh"><div class="pin"><svg viewBox="0 0 24 24"><path d="M3 10 12 4l9 6"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg></div><div><b>${SCHOOL.name} им. Д.Р. Гилемханова</b><small>${SCHOOL.addr}, Казань</small></div></div>`;
  if (!R) {
    el.innerHTML = `${head}<div class="trip" style="--dur:9s"><span class="lab">ДОМ → ШКОЛА</span><div class="hm">${HOME}</div><div class="sc">${SCH}</div><div class="path"></div><div class="gnd"></div><div class="walker">${WALKER}</div></div>
      <p class="note">${msg ? esc(msg) : 'Покажу, сколько идти пешком, когда выходить к первому уроку и маршрут на карте.'}</p>
      <div class="acts"><button class="pri" id="rGo">${Icon('locate')} Построить от меня</button><a href="${ya()}" target="_blank" rel="noopener">Яндекс Карты</a></div>
      <p class="note">Геопозиция нужна один раз и хранится только на этом телефоне. Для расчёта маршрута координаты отправляются в OpenStreetMap.</p>`;
  } else {
    const L = leaveInfo(R.dur), km = R.dist < 1000 ? Math.round(R.dist / 10) * 10 + ' м' : (R.dist / 1000).toFixed(1).replace('.', ',') + ' км', steps = Math.round(R.dist / .7);
    const dur = Math.max(5, Math.min(14, L.walk / 2.5));
    el.innerHTML = `${head}<div class="big"><div><b>${L.walk + L.winter}</b>${plural(L.walk + L.winter, 'минута', 'минуты', 'минут')}</div><div><b>${km}</b>пешком</div><div><b>${(steps / 1000).toFixed(1).replace('.', ',')}k</b>шагов</div></div>
      <div class="leave${L.late ? ' late' : ''}">${L.html}</div>
      <div class="trip" style="--dur:${dur}s"><span class="lab">${HOMEPT ? 'ДОМ' : 'ТЫ'} → ШКОЛА</span><span class="lab2">${L.winter ? `${Icon('snowflake')} +${L.winter} мин на снег` : ''}</span><div class="hm">${HOME}</div><div class="sc">${SCH}</div><div class="path"></div><div class="gnd"></div>
        ${Array.from({ length: 9 }, (_, i) => `<i class="fp" style="left:${12 + i * 9}%;bottom:${i % 2 ? 7 : 10}px"></i>`).join('')}${Array.from({ length: 12 }, (_, i) => `<i class="tf" style="left:${(i * 29) % 100}%;animation-duration:${3 + i % 4}s;animation-delay:-${i * .5}s"></i>`).join('')}<div class="walker">${WALKER}</div></div>
      <div class="rmap" id="rmap"><div class="ld">Загружаю карту…</div></div>
      <div class="acts"><button id="rGo">${Icon('refresh')} Обновить</button>${HOMEPT ? '<button id="rForget">Забыть дом</button>' : `<button id="rHome">${Icon('home')} Это мой дом</button>`}<a class="pri" href="${ya(R.from)}" target="_blank" rel="noopener">Вести в Яндекс Картах</a></div>
      <p class="note">${R.real ? 'Маршрут пешком по данным OpenStreetMap' : 'Сервис маршрутов не ответил — показал примерно, по прямой с поправкой'}${SP && SP.exact ? '' : '. Точка школы примерная'}. ${HOMEPT ? 'Считаю от сохранённого дома (только на этом телефоне).' : ''}</p>`;
    requestAnimationFrame(() => { const m = $('#rmap'); if (m) TileMap(m, R.line, R.from, R.to) });
  }
  const go = $('#rGo'); if (go) go.onclick = locate;
  const hm = $('#rHome'); if (hm) hm.onclick = () => { HOMEPT = R.from; put('home', HOMEPT); renderRoad() };
  const fg = $('#rForget'); if (fg) fg.onclick = () => { HOMEPT = null; put('home', null); renderRoad() };
}
async function build(from) {
  const to = await schoolPoint(); const r = await route(from, to);
  R = { ...r, from, to, at: Date.now() }; put('route', R); renderRoad();
}
function locate() {
  if (busy) return; if (!navigator.geolocation) return renderRoad('Этот браузер не умеет определять геопозицию.');
  busy = true; const b = $('#rGo'); if (b) b.textContent = 'Определяю…';
  navigator.geolocation.getCurrentPosition(async p => { busy = false; await build({ lat: p.coords.latitude, lon: p.coords.longitude }) },
    e => { busy = false; renderRoad(e.code === 1 ? 'Нет доступа к геопозиции. Разреши её для сайта в настройках браузера (Safari: Настройки → Приложения → Safari → Геопозиция).' : 'Не получилось определить, где ты. Попробуй на улице или с включённым Wi-Fi.') },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
}

schoolPoint().then(() => { if (HOMEPT && (!R || Date.now() - R.at > 7 * 864e5)) build(HOMEPT); else renderRoad() });
renderRoad();
loadWx();
setInterval(() => loadWx(), 30 * 60e3);
setInterval(() => { if (R && !document.hidden) { const l = document.querySelector('#road .leave'); if (l) { const L = leaveInfo(R.dur); l.innerHTML = L.html; l.className = 'leave' + (L.late ? ' late' : '') } } }, 60e3);
})();
