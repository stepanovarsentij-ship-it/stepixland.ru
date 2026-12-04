"""Builds calendar feeds (calendar-0/5/10.ics) from data.json.
Run: python3 build.py   (GitHub Actions runs it every night and after each change)."""
import json, datetime as dt
from zoneinfo import ZoneInfo

D = json.load(open('data.json', encoding='utf-8'))
TZ = ZoneInfo(D.get('tz', 'Europe/Moscow'))
DAYS = 28

def bells_of(wd):
    return D.get('dayBells', {}).get(str(wd)) or D['bells']

def lessons_for(day):
    wd = day.isoweekday()
    base, bl, out = D['week'].get(str(wd), []), bells_of(wd), []
    for i, b in enumerate(base):
        if b and b.get('s') and i < len(bl):
            out.append({'n': i + 1, 's': b['s'], 'r': b.get('r', ''), 'st': bl[i][0], 'en': bl[i][1]})
    for c in [c for c in D.get('changes', []) if c['d'] == day.isoformat()]:
        l = next((x for x in out if x['n'] == c['n']), None)
        if not l and c['t'] != 'cancel' and c['n'] - 1 < len(bl):
            l = {'n': c['n'], 's': c.get('s') or '—', 'r': c.get('r', ''), 'st': bl[c['n'] - 1][0], 'en': bl[c['n'] - 1][1]}
            out.append(l)
        if not l: continue
        if c['t'] == 'cancel': l['cancel'] = True
        if c['t'] == 'replace': l['s'] = c.get('s') or l['s']; l['r'] = c.get('r') or l['r']
        if c['t'] == 'room' and c.get('r'): l['r'] = c['r']
        l['chg'] = c['t']
    return sorted([l for l in out if not l.get('cancel')], key=lambda x: x['n'])

import re
TEST_RE = re.compile(r'контрольн|проверочн|самостоятельн|зач[её]т|диктант|\bтест|экзамен|\bвпр\b', re.I)
def is_test(h): return bool(h.get('test')) or bool(TEST_RE.search(h.get('t', '')))

def esc(s): return str(s).replace('\\', '\\\\').replace(';', '\\;').replace(',', '\\,').replace('\n', '\\n')
def utc(day, hm):
    h, m = map(int, hm.split(':'))
    return dt.datetime(day.year, day.month, day.day, h, m, tzinfo=TZ).astimezone(dt.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
def fold(line):  # RFC 5545: lines over 75 octets are folded
    b, out = line.encode('utf-8'), []
    while len(b) > 74:
        cut = 74
        while (b[cut] & 0xC0) == 0x80: cut -= 1
        out.append(b[:cut].decode()); b = b' ' + b[cut:]
    out.append(b.decode()); return '\r\n'.join(out)

def build(alarm):
    today = dt.datetime.now(TZ).date()
    stamp = dt.datetime.now(dt.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//stepixland//starosta//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
         'X-WR-CALNAME:Староста — уроки', 'X-WR-TIMEZONE:' + str(TZ), 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H']
    for k in range(DAYS):
        day = today + dt.timedelta(days=k); ls = lessons_for(day)
        # контрольные: reminder the evening before at 19:00
        for h in [h for h in D.get('hw', []) if h['d'] == (day + dt.timedelta(days=1)).isoformat() and is_test(h)]:
            L += ['BEGIN:VEVENT', f"UID:test-{h.get('id', h['s'])}-{h['d']}@stepixland.ru", f'DTSTAMP:{stamp}', f'DTSTART:{utc(day, "19:00")}', f'DTEND:{utc(day, "19:15")}',
                  f"SUMMARY:{esc('Завтра контрольная: ' + h['s'])}", f"DESCRIPTION:{esc(h['t'])}", 'TRANSP:TRANSPARENT',
                  'BEGIN:VALARM', 'ACTION:DISPLAY', f"DESCRIPTION:{esc('Завтра контрольная: ' + h['s'])}", 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']
        if not ls: continue
        hwd = [h for h in D.get('hw', []) if h['d'] == day.isoformat()]
        if D.get('morning'):
            summ = '\n'.join(f"{l['n']}. {l['st']} {l['s']}" + (f" (каб. {l['r']})" if l['r'] else '') for l in ls)
            m_end = (dt.datetime.combine(day, dt.time(*map(int, D['morning'].split(':'))), TZ) + dt.timedelta(minutes=5)).strftime('%H:%M')
            L += ['BEGIN:VEVENT', f'UID:{day}-morning@stepixland.ru', f'DTSTAMP:{stamp}', f"DTSTART:{utc(day, D['morning'])}", f'DTEND:{utc(day, m_end)}',
                  f'SUMMARY:{esc("Уроков сегодня: " + str(len(ls)))}', f'DESCRIPTION:{esc(summ)}', 'TRANSP:TRANSPARENT',
                  'BEGIN:VALARM', 'ACTION:DISPLAY', f'DESCRIPTION:{esc("Расписание на сегодня")}', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']
        for l in ls:
            hw = '; '.join(h['t'] for h in hwd if h['s'].lower() == l['s'].lower())
            desc = ('Изменение в расписании. ' if l.get('chg') else '') + (f'ДЗ: {hw}' if hw else '')
            L += ['BEGIN:VEVENT', f"UID:{day}-{l['n']}@stepixland.ru", f'DTSTAMP:{stamp}', f"DTSTART:{utc(day, l['st'])}", f"DTEND:{utc(day, l['en'])}",
                  f"SUMMARY:{esc(l['s'] + (' · каб. ' + l['r'] if l['r'] else ''))}", f"LOCATION:{esc('каб. ' + l['r'] if l['r'] else '')}", f'DESCRIPTION:{esc(desc)}',
                  'BEGIN:VALARM', 'ACTION:DISPLAY', f"DESCRIPTION:{esc(l['s'] + ' · каб. ' + (l['r'] or '—'))}", f'TRIGGER:-PT{alarm}M', 'END:VALARM', 'END:VEVENT']
    # class events (контрольные, мероприятия, напоминания) from the teacher/starosta panel
    KIND = {'test': 'Контрольная', 'sam': 'Самостоятельная', 'event': 'Мероприятие', 'date': 'Важная дата', 'remind': 'Напоминание'}
    for e in D.get('events', []):
        try: d = dt.date.fromisoformat(e['d'])
        except Exception: continue
        if not (today - dt.timedelta(days=1) <= d <= today + dt.timedelta(days=60)): continue
        title = f"{KIND.get(e.get('kind'), 'Событие')}: {e.get('title', '')}"
        ev = ['BEGIN:VEVENT', f"UID:ev-{e.get('id', e['d'])}@stepixland.ru", f'DTSTAMP:{stamp}', f"SUMMARY:{esc(title)}"]
        if e.get('note'): ev.append(f"DESCRIPTION:{esc(e['note'])}")
        if e.get('time'):
            h, m = map(int, e['time'].split(':')); end = (h * 60 + m + 45)
            ev += [f"DTSTART:{utc(d, e['time'])}", f"DTEND:{utc(d, f'{min(end // 60, 23):02d}:{end % 60 if end // 60 < 24 else 59:02d}')}"]
            trig = 'TRIGGER:-PT30M'
        else:
            ev += [f'DTSTART;VALUE=DATE:{d:%Y%m%d}', f'DTEND;VALUE=DATE:{d + dt.timedelta(days=1):%Y%m%d}', 'TRANSP:TRANSPARENT']
            trig = 'TRIGGER:-PT5H'   # all-day: the evening before at 19:00
        if e.get('remind'): ev += ['BEGIN:VALARM', 'ACTION:DISPLAY', f'DESCRIPTION:{esc(title)}', trig, 'END:VALARM']
        L += ev + ['END:VEVENT']
    L.append('END:VCALENDAR')
    return '\r\n'.join(fold(x) for x in L) + '\r\n'

for a in (0, 5, 10):
    open(f'calendar-{a}.ics', 'w', encoding='utf-8', newline='').write(build(a))
print('ok')
