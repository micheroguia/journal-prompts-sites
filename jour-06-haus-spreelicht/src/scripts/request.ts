// Page de demande : le séjour (dates, personnes, chambre, prix) et les coordonnées deviennent un e-mail
// prêt à envoyer, dans la langue de la page. Le séjour est vérifié avant tout envoi.
import { mailForm } from './forms';
import { initStay } from './stay';
import { parseDay } from '../lib/stay';

type Keys = 'greeting' | 'thanks' | 'subject' | 'mailIntro' | 'fix' | 'name' | 'email' | 'phone' | 'message' | 'room' | 'anyRoom' | 'door'
  | 'arrival' | 'departure' | 'adults' | 'children' | 'breakfast' | 'lineRoom' | 'lineBreakfast' | 'lineTax' | 'lineTotal';

const form = document.getElementById('anfrage-form') as HTMLFormElement | null;
const raw = document.getElementById('request-data')?.textContent;
const root = form?.querySelector<HTMLElement>('[data-stay]');
const stay = root ? initStay(root) : null;

if (form && raw && stay) {
  const d = JSON.parse(raw) as { to: string; locale: string; t: Record<Keys, string> };
  const fill = (tpl: string, v: Record<string, string>) => tpl.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? '');
  const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';
  const longDate = (iso: string) => {
    const t = parseDay(iso);
    return t === null ? iso : new Intl.DateTimeFormat(d.locale, { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(t));
  };
  const shortDate = (iso: string) => {
    const t = parseDay(iso);
    return t === null ? iso : new Intl.DateTimeFormat(d.locale, { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(t));
  };

  mailForm({
    form,
    to: d.to,
    check: () => stay.validate(),
    build: () => {
      const s = stay.state();
      const roomName = s.room && s.roomId ? `${fill(d.t.door, { number: s.room.number })}, ${s.room.name}` : d.t.anyRoom;
      const lines = [
        d.t.greeting, '',
        d.t.mailIntro, '',
        `${d.t.room}: ${roomName}`,
        `${d.t.arrival}: ${longDate(s.arrival)}`,
        `${d.t.departure}: ${longDate(s.departure)}`,
        `${d.t.adults}: ${s.adults}`,
        `${d.t.children}: ${s.children}`,
        ...(s.breakfast ? [d.t.breakfast] : []),
        '',
        `${fill(d.t.lineRoom, { nights: s.labels.nights })}: ${s.labels.room}`,
        ...(s.breakfast ? [`${d.t.lineBreakfast}: ${s.labels.breakfast}`] : []),
        `${d.t.lineTax}: ${s.labels.cityTax}`,
        `${d.t.lineTotal}: ${s.labels.total}`,
        '',
        `${d.t.name}: ${value('name')}`,
        `${d.t.email}: ${value('email')}`,
        ...(value('phone') ? [`${d.t.phone}: ${value('phone')}`] : []),
        ...(value('message') ? ['', `${d.t.message}:`, value('message')] : []),
        '', d.t.thanks,
      ];
      return {
        subject: fill(d.t.subject, { arrival: shortDate(s.arrival), departure: shortDate(s.departure), room: s.roomId && s.room ? s.room.name : d.t.anyRoom }),
        body: lines.join('\n'),
      };
    },
  });
}
