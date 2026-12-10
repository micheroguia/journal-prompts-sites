// Tests du calcul de séjour : node --test tests/stay.test.mjs
// (Node 24 lit directement le TypeScript simple de src/lib/stay.ts.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkStay, priceStay, daysBetween, addDays, addMonths, parseDay, todayIn } from '../src/lib/stay.ts';

const RULES = { breakfast: 26, cityTax: 0.075, minNights: 1, maxNights: 21, maxMonthsAhead: 18 };
const base = { arrival: '2027-03-12', departure: '2027-03-15', adults: 2, children: 0, rate: 189, breakfast: false, capacity: 2, today: '2026-12-10' };

test('dates du calendrier', () => {
  assert.equal(parseDay('2027-02-29'), null, '29 février 2027 n\'existe pas');
  assert.notEqual(parseDay('2028-02-29'), null, '2028 est bissextile');
  assert.equal(parseDay('12.03.2027'), null);
  assert.equal(daysBetween('2027-03-28', '2027-03-29'), 1, 'nuit du passage à l\'heure d\'été');
  assert.equal(daysBetween('2027-10-30', '2027-11-01'), 2, 'retour à l\'heure d\'hiver');
  assert.equal(addDays('2027-03-31', 1), '2027-04-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addMonths('2027-01-31', 1), '2027-02-28');
  assert.equal(addMonths('2026-12-10', 18), '2028-06-10');
});

test('la date du jour est celle de Berlin', () => {
  // 23:30 UTC le 31 décembre = déjà le 1er janvier à Berlin
  assert.equal(todayIn('Europe/Berlin', new Date('2026-12-31T23:30:00Z')), '2027-01-01');
});

test('séjours refusés, avec la bonne raison', () => {
  assert.equal(checkStay({ ...base, arrival: '' }, RULES), 'missingDates');
  assert.equal(checkStay({ ...base, arrival: '2027-02-30' }, RULES), 'invalidDate');
  assert.equal(checkStay({ ...base, arrival: '2026-12-09', departure: '2026-12-11' }, RULES), 'pastArrival');
  assert.equal(checkStay({ ...base, departure: '2027-03-12' }, RULES), 'departureNotAfterArrival');
  assert.equal(checkStay({ ...base, departure: '2027-03-11' }, RULES), 'departureNotAfterArrival');
  assert.equal(checkStay({ ...base, departure: '2027-04-03' }, RULES), 'tooLong', '22 nuits');
  assert.equal(checkStay({ ...base, arrival: '2028-06-11', departure: '2028-06-12' }, RULES), 'tooFarAhead');
  assert.equal(checkStay({ ...base, adults: 0, children: 1 }, RULES), 'noAdult');
  assert.equal(checkStay({ ...base, adults: 2, children: 1 }, RULES), 'tooManyGuests');
});

test('séjours acceptés aux limites', () => {
  assert.equal(checkStay({ ...base, arrival: '2026-12-10', departure: '2026-12-11' }, RULES), null, 'arrivée aujourd\'hui');
  assert.equal(checkStay({ ...base, departure: '2027-04-02' }, RULES), null, '21 nuits');
  assert.equal(checkStay({ ...base, arrival: '2028-06-10', departure: '2028-06-11' }, RULES), null, '18 mois pile');
  assert.equal(checkStay({ ...base, adults: 2, children: 2, capacity: 4 }, RULES), null);
});

test('prix du séjour', () => {
  assert.deepEqual(priceStay(base, RULES), { nights: 3, room: 567, breakfast: 0, cityTax: 42.53, total: 609.53 });
  // petit-déjeuner pour 2 adultes, les enfants ne paient pas
  assert.deepEqual(priceStay({ ...base, breakfast: true, children: 1, capacity: 4 }, RULES), { nights: 3, room: 567, breakfast: 156, cityTax: 42.53, total: 765.53 });
  // tarif avec centimes : arrondi au centime près, sans erreur de virgule flottante
  assert.equal(priceStay({ ...base, rate: 189.9, departure: '2027-03-13' }, RULES).cityTax, 14.24);
});
