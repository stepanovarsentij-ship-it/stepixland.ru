/* Реакции «спасибо» и значки-специализации для вкладки «Помощь». Всё нарисовано вручную в SVG, без эмодзи.
   window.HelpArt = { rx(key), RX, badge(subj, n), title(subj) } — используется в help.js. */
(() => {
let U = 0;
const sp = (x, y, r, c, d = 0) => `<path class="rx-sp" style="animation-delay:${d}s" d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="${c}"/>`;
const glow = (u, c) => `<radialGradient id="${u}g"><stop offset="0" stop-color="${c}" stop-opacity=".5"/><stop offset=".6" stop-color="${c}" stop-opacity=".14"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const lin = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;

const ART = {
  // мозг: объяснил понятно
  brain: u => `<defs>${glow(u, '#ff7ad1')}${lin(u + 'b', [[0, '#ffd3e6'], [.5, '#ff8fbe'], [1, '#d9478a']])}</defs>
    <circle cx="32" cy="33" r="31" fill="url(#${u}g)"/>
    <g class="rx-bob">
    <path d="M31 12C25 8 15 11 14 19C8 21 6.5 30 10.5 34.5C7.5 41 11.5 49 19.5 49C22.5 54.5 30 54.5 31 50Z" fill="url(#${u}b)" stroke="#a8305f" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M33 12C39 8 49 11 50 19C56 21 57.5 30 53.5 34.5C56.5 41 52.5 49 44.5 49C41.5 54.5 34 54.5 33 50Z" fill="url(#${u}b)" stroke="#a8305f" stroke-width="1.6" stroke-linejoin="round"/>
    <g stroke="#b83a72" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8">
      <path d="M20 18q6 1 6 7"/><path d="M13.5 29q7-2.5 10.5 3"/><path d="M17.5 41q4-5.5 10-3"/><path d="M26 25.5q-1.5 5 3 7.5"/>
      <path d="M44 18q-6 1-6 7"/><path d="M50.5 29q-7-2.5-10.5 3"/><path d="M46.5 41q-4-5.5-10-3"/><path d="M38 25.5q1.5 5-3 7.5"/></g>
    <path d="M18 15.5q4.5-3.5 10-2" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".8"/>
    <path d="M38.5 13.5q3.5-1.5 7 0" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".6"/>
    <circle cx="12.5" cy="26" r="1.5" fill="#fff" opacity=".7"/></g>
    ${sp(55, 9, 6, '#f5c76a')}${sp(7, 11, 4, '#fff', -.6)}${sp(57, 50, 3.5, '#ff7ad1', -1.1)}`,
  // молния: молниеносно
  bolt: u => `<defs>${glow(u, '#ffb02e')}${lin(u + 'b', [[0, '#fffbd6'], [.4, '#ffd65a'], [1, '#ee7d12']], .6, 1)}</defs>
    <circle cx="32" cy="32" r="31" fill="url(#${u}g)"/>
    <g class="rx-dash" stroke="#ffd65a" stroke-linecap="round"><path d="M3 24h11" stroke-width="3"/><path d="M1 33h10" stroke-width="2.4" opacity=".8"/><path d="M5 42h8" stroke-width="2" opacity=".6"/></g>
    <g class="rx-zap"><path d="M38.5 4.5L14.5 36H29L22.5 59.5L50.5 25H35L42.5 4.5Z" fill="url(#${u}b)" stroke="#a9560c" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M37.5 8.5L19.5 33H27" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
    <path d="M34 29H44" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".55"/></g>
    ${sp(54, 9, 5.5, '#fff')}${sp(57, 47, 3.5, '#ffd65a', -.7)}`,
  // сердце с лисьими ушками: с душой
  heart: u => `<defs>${glow(u, '#ff3b47')}${lin(u + 'b', [[0, '#ff7c88'], [.5, '#ff3b47'], [1, '#bf1729']])}${lin(u + 'f', [[0, '#f5874a'], [1, '#d6421e']])}</defs>
    <circle cx="32" cy="33" r="31" fill="url(#${u}g)"/>
    <g class="rx-beat">
    <path d="M13 20L8.5 2.5L26.5 12Z" fill="url(#${u}f)" stroke="#8c2a10" stroke-width="1.4" stroke-linejoin="round"/><path d="M14 16L11.5 6.5L21 12Z" fill="#fff1e2"/>
    <path d="M51 20L55.5 2.5L37.5 12Z" fill="url(#${u}f)" stroke="#8c2a10" stroke-width="1.4" stroke-linejoin="round"/><path d="M50 16L52.5 6.5L43 12Z" fill="#fff1e2"/>
    <path d="M32 57C14 45 6.5 35 6.5 25.5C6.5 16.5 13 11 21 11C26 11 30 14 32 18C34 14 38 11 43 11C51 11 57.5 16.5 57.5 25.5C57.5 35 50 45 32 57Z" fill="url(#${u}b)" stroke="#8f1222" stroke-width="1.6"/>
    <path d="M13.5 22q2-6.5 8.5-7.5" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/><circle cx="12.5" cy="27.5" r="1.7" fill="#fff" opacity=".7"/>
    <path d="M19.5 30q4.5-5.5 9 0M35.5 30q4.5-5.5 9 0" stroke="#4a0a14" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="17.5" cy="36.5" rx="3.8" ry="2.3" fill="#ffb3c0" opacity=".85"/><ellipse cx="46.5" cy="36.5" rx="3.8" ry="2.3" fill="#ffb3c0" opacity=".85"/>
    <path d="M28 36q4 4.5 8 0" stroke="#4a0a14" stroke-width="2.2" fill="#7a1220" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${sp(57, 10, 4.5, '#ff9ec7')}${sp(6, 46, 3.5, '#fff', -.8)}`,
  // спасательный круг: спас меня
  save: u => `<defs>${glow(u, '#5aa9ff')}${lin(u + 'r', [[0, '#ff6b74'], [1, '#c41a2c']], 1, 1)}${lin(u + 'w', [[0, '#ffffff'], [1, '#d9dce6']], 1, 1)}</defs>
    <circle cx="32" cy="32" r="31" fill="url(#${u}g)"/>
    <g class="rx-spin">
    <circle cx="32" cy="32" r="27" fill="none" stroke="#f5c76a" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round"/>
    <circle cx="32" cy="32" r="18" fill="none" stroke="url(#${u}w)" stroke-width="12"/>
    <circle cx="32" cy="32" r="18" fill="none" stroke="url(#${u}r)" stroke-width="12" stroke-dasharray="14.14 14.14" stroke-dashoffset="7.07"/>
    <circle cx="32" cy="32" r="24" fill="none" stroke="#000" stroke-opacity=".25"/><circle cx="32" cy="32" r="12" fill="none" stroke="#000" stroke-opacity=".3"/>
    ${[45, 135, 225, 315].map(a => `<rect transform="rotate(${a} 32 32)" x="43.5" y="30" width="13" height="4" rx="1.6" fill="#e9b85a" stroke="#a87a26" stroke-width=".8"/>`).join('')}</g>
    <path d="M16 25A17 17 0 0 1 25 15" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".75"/>
    ${sp(8, 9, 4.5, '#9fd3ff')}${sp(57, 55, 3.5, '#5aa9ff', -.9)}`,
  // корона с лентой GOAT
  goat: u => `<defs>${glow(u, '#f5c76a')}${lin(u + 'g2', [[0, '#fff3c4'], [.45, '#f5c76a'], [1, '#b97a18']])}${lin(u + 'r', [[0, '#ff5a63'], [1, '#b3162a']])}</defs>
    <circle cx="32" cy="30" r="31" fill="url(#${u}g)"/>
    <g class="rx-bob">
    <path d="M11 38.5L8.5 15L22 26L32 7.5L42 26L55.5 15L53 38.5Z" fill="url(#${u}g2)" stroke="#8f5f10" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="8.5" cy="15" r="2.8" fill="#ffe08a" stroke="#8f5f10"/><circle cx="32" cy="7.5" r="3" fill="#ffe08a" stroke="#8f5f10"/><circle cx="55.5" cy="15" r="2.8" fill="#ffe08a" stroke="#8f5f10"/>
    <circle cx="32" cy="29" r="4.2" fill="#ff3b47" stroke="#7a1220" stroke-width="1.2"/><circle cx="30.6" cy="27.6" r="1.3" fill="#fff" opacity=".85"/>
    <circle cx="19.5" cy="32" r="2.7" fill="#5aa9ff" stroke="#1e4f8a"/><circle cx="44.5" cy="32" r="2.7" fill="#3ee08f" stroke="#167a4a"/>
    <path d="M14 34L12.6 21" stroke="#fff" stroke-width="2" opacity=".65" stroke-linecap="round"/></g>
    <path d="M2.5 42H10V56L6.2 52L2.5 56Z" fill="#8f1222"/><path d="M61.5 42H54V56L57.8 52L61.5 56Z" fill="#8f1222"/>
    <rect x="6.5" y="39" width="51" height="13.5" rx="3" fill="url(#${u}r)" stroke="#6e0f1b" stroke-width="1.2"/>
    <path d="M9 41.5H55" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
    <text x="32" y="49.6" text-anchor="middle" font-family="Unbounded,system-ui,sans-serif" font-weight="800" font-size="9.6" letter-spacing="1.2" fill="#fff">GOAT</text>
    ${sp(56, 6, 5, '#fff')}${sp(6, 6, 3.5, '#f5c76a', -.7)}`
};
const RX = [['brain', 'Объяснил понятно'], ['bolt', 'Быстро'], ['heart', 'С душой'], ['save', 'Спас меня'], ['goat', 'GOAT']];
const rx = k => ART[k] ? `<svg class="rxi" viewBox="0 0 64 64" aria-hidden="true">${ART[k]('rx' + (++U) + '_')}</svg>` : '';

// ---------- значки-специализации ----------
const SPEC = [[/геометр/, 'Геометр'], [/алгебр|математ/, 'Математик'], [/физик/, 'Физик'], [/хими/, 'Химик'], [/биолог/, 'Биолог'], [/англ/, 'Полиглот'],
  [/русск/, 'Грамотей'], [/литер/, 'Книжный червь'], [/истор/, 'Историк'], [/географ/, 'Географ'], [/информ/, 'Хакер'], [/общество/, 'Юрист']];
const title = s => { const l = String(s).toLowerCase(); const m = SPEC.find(([r]) => r.test(l)); return m ? m[1] : 'Знаток: ' + s };
const COLS = [['#fff0b8', '#f5c76a', '#a8741a'], ['#c8ffe2', '#3ee08f', '#167a4a'], ['#d6ebff', '#5aa9ff', '#1e4f8a'], ['#ffd6ec', '#ff7ad1', '#9c2d6c'], ['#e6dcff', '#9b7bff', '#4b2fa8'], ['#ffd2d5', '#ff5a63', '#8f1222']];
const hash = s => { let h = 0; for (const c of String(s).toLowerCase()) h = (h * 31 + c.codePointAt(0)) >>> 0; return h };
function badge(subj, n) {
  const t = title(subj), [a, b, c] = COLS[hash(t) % COLS.length], u = 'bd' + (++U), letter = t.replace(/^Знаток: /, '').trim()[0] || '?';
  const lvl = n >= 10 ? 3 : n >= 6 ? 2 : 1;   // 3 / 6 / 10 помощей — бронза, серебро, золото звёздочками
  return `<span class="hp-bd" title="${t.replace(/"/g, '&quot;')} · ${n} помощ${n % 10 === 1 && n % 100 !== 11 ? 'ь' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? 'и' : 'ей'}"><svg viewBox="0 0 24 24" aria-hidden="true"><defs>${lin(u, [[0, a], [.55, b], [1, c]])}</defs>
    <path d="M12 1.5L21.1 6.75V17.25L12 22.5L2.9 17.25V6.75Z" fill="url(#${u})" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12 4.2L18.7 8.1V15.9L12 19.8L5.3 15.9V8.1Z" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".9"/>
    <path d="M6 7.4L12 4" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>
    <text x="12" y="15.6" text-anchor="middle" font-family="Unbounded,system-ui,sans-serif" font-weight="800" font-size="9" fill="${c}">${letter}</text>
    ${Array.from({ length: lvl }, (_, i) => `<circle cx="${12 + (i - (lvl - 1) / 2) * 3.4}" cy="20.6" r="1.25" fill="#fff" stroke="${c}" stroke-width=".6"/>`).join('')}</svg></span>`;
}
window.HelpArt = { rx, RX, badge, title };
})();
