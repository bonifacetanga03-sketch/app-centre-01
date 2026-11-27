/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCivilReference,
  filterCivilActs,
  computeExportSize,
  formatFrenchDate,
  INITIAL_ACTS,
  DOUALA_CENTRES,
  filterDoualaCentres,
  findDoualaCentreByIdOrName
} from './civilRegistry.ts';

test('validateCivilReference accepts standard reference #BUNEC-DLA1-2025-08491 (Douala)', () => {
  const result = validateCivilReference('#BUNEC-DLA1-2025-08491');
  assert.equal(result.valid, true);
  assert.equal(result.normalized, '#BUNEC-DLA1-2025-08491');
  assert.ok(result.matchedAct);
  assert.equal(result.matchedAct?.titulaire.nom, 'NJOH DIBOUNDJE');
  assert.ok(result.matchedAct?.arrondissement.includes('Douala 1er'));
});

test('validateCivilReference accepts input without hashtag prefix and finds act', () => {
  const result = validateCivilReference('BUNEC-DLA1-2025-08491');
  assert.equal(result.valid, true);
  assert.equal(result.normalized, '#BUNEC-DLA1-2025-08491');
  assert.equal(result.matchedAct?.titulaire.prenoms, 'Epossi Ngono');
});

test('validateCivilReference accepts Cameroonian act number format 1482/EC/DLA1/1998', () => {
  const result = validateCivilReference('1482/EC/DLA1/1998');
  assert.equal(result.valid, true);
  assert.ok(result.matchedAct);
  assert.equal(result.matchedAct?.reference, '#BUNEC-DLA1-2025-08491');
});

test('validateCivilReference rejects empty or invalid string', () => {
  const emptyRes = validateCivilReference('   ');
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.error);

  const invalidRes = validateCivilReference('xyz-invalid-1234');
  assert.equal(invalidRes.valid, false);
});

test('filterCivilActs filters by category in Douala', () => {
  const naissances = filterCivilActs(INITIAL_ACTS, 'naissances', '');
  assert.ok(naissances.length >= 2);
  assert.ok(naissances.every((a) => a.type === 'naissance'));

  const mariages = filterCivilActs(INITIAL_ACTS, 'mariages', '');
  assert.ok(mariages.some((a) => a.type === 'mariage' || a.type === 'coutumier'));
});

test('filterCivilActs searches by name and reference in Douala', () => {
  const results = filterCivilActs(INITIAL_ACTS, 'tous', 'Epossi');
  assert.ok(results.length >= 1);
  assert.ok(results.some((a) => a.titulaire.prenoms.includes('Epossi')));

  const refResults = filterCivilActs(INITIAL_ACTS, 'tous', '01044');
  assert.equal(refResults.length, 1);
  assert.equal(refResults[0].titulaire.prenoms, 'Moukoko Ndongo');
});

test('computeExportSize returns appropriate metadata according to DPI for Cameroon', () => {
  const size150 = computeExportSize(150);
  assert.equal(size150.label, '450 Ko');

  const size300 = computeExportSize(300);
  assert.equal(size300.label, '1.2 Mo');

  const size600 = computeExportSize(600);
  assert.equal(size600.label, '3.6 Mo');
});

test('formatFrenchDate formats ISO dates to readable French format', () => {
  const formatted = formatFrenchDate('1994-06-18');
  assert.equal(formatted, '18 juin 1994');
});

test('DOUALA_CENTRES lists all Douala arrondissements and filters accurately', () => {
  assert.ok(DOUALA_CENTRES.length >= 15);
  const dla5 = filterDoualaCentres('dla5', '');
  assert.equal(dla5.length, 3);
  assert.ok(dla5.some((c) => c.name.includes('Bonamoussadi')));

  const akwaSearch = filterDoualaCentres('tous', 'Akwa');
  assert.ok(akwaSearch.some((c) => c.id === 'dla1-akwa'));

  const matched = findDoualaCentreByIdOrName('Bonabéri');
  assert.equal(matched.arrondissementId, 'dla4');
});

