// Statut « ouvert / fermé » en direct, à l'heure de Hambourg, et la ligne « aujourd'hui » des horaires.

interface StatusData {
  locale: string;
  timeZone: string;
  hours: Record<string, { open: string; close: string } | null>;
  t: { openUntil: string; opensLater: string; closedUntil: string; tomorrow: string; onDay: string; time: string; today: string };
}

const fill = (tpl: string, values: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? '');
const toMinutes = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function nowIn(timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return { day: WEEKDAYS.indexOf(get('weekday')), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export function initStatus() {
  const el = document.getElementById('status-data');
  if (!el?.textContent) return;
  const d = JSON.parse(el.textContent) as StatusData;
  const { day, minutes } = nowIn(d.timeZone);
  const time = (hhmm: string) => fill(d.t.time, { time: hhmm });
  const dayName = (offset: number) =>
    new Intl.DateTimeFormat(d.locale, { weekday: 'long', timeZone: d.timeZone }).format(new Date(Date.now() + offset * 864e5));

  let text: string;
  const today = d.hours[String(day)];
  if (today && minutes < toMinutes(today.open)) text = fill(d.t.opensLater, { time: time(today.open) });
  else if (today && minutes < toMinutes(today.close)) text = fill(d.t.openUntil, { time: time(today.close) });
  else {
    let offset = 1;
    while (offset < 8 && !d.hours[String((day + offset) % 7)]) offset++;
    const next = d.hours[String((day + offset) % 7)];
    text = next
      ? fill(d.t.closedUntil, { day: offset === 1 ? d.t.tomorrow : fill(d.t.onDay, { day: dayName(offset) }), time: time(next.open) })
      : '';
  }
  if (text) document.querySelectorAll<HTMLElement>('[data-status]').forEach((s) => { s.textContent = text; });

  document.querySelectorAll<HTMLElement>(`[data-day="${day}"]`).forEach((row) => {
    row.dataset.today = 'true';
    const label = row.querySelector('[data-today-label]');
    if (label) label.textContent = ` (${d.t.today})`;
  });
}
