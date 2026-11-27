/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDossierPayload,
  buildExportPreferencePayload,
  buildNotificationPayload,
  evaluateRuleInvariants
} from './src/lib/firebaseValidation.ts';
import { INITIAL_DOSSIERS, INITIAL_EXPORT_SETTINGS, INITIAL_NOTIFICATIONS } from './src/utils/civilRegistry.ts';

const validBase = {
  ...buildDossierPayload(INITIAL_DOSSIERS[0], 'uid1'),
  createdAt: 'SERVER_TIME',
  updatedAt: 'SERVER_TIME'
};

test('Dirty Dozen #1-4: blocks unauthenticated, unverified, cross-user read, and blanket list scraping', () => {
  assert.equal(
    evaluateRuleInvariants({ auth: null, targetUserId: 'uid1', docId: 'dossier-1', operation: 'get' }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: false },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'create',
      incoming: validBase
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid2',
      docId: 'dossier-1',
      operation: 'get'
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid2', emailVerified: true },
      targetUserId: 'uid1',
      docId: '',
      operation: 'list',
      existing: { ownerId: 'uid1' }
    }),
    'PERMISSION_DENIED'
  );
});

test('Dirty Dozen #5-8: blocks ghost fields, ID poisoning, owner spoofing, and client timestamps', () => {
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'create',
      incoming: { ...validBase, isAdmin: true }
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: '../../evil',
      operation: 'create',
      incoming: { ...validBase, id: '../../evil' }
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'create',
      incoming: { ...validBase, ownerId: 'uid2' }
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'create',
      incoming: { ...validBase, createdAt: '2020-01-01T00:00:00Z' }
    }),
    'PERMISSION_DENIED'
  );
});

test('Dirty Dozen #9-12: blocks archived mutation, shadow update, unbounded arrays, and 10KB title', () => {
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'update',
      existing: { ...validBase, status: 'archived' },
      incoming: { ...validBase, status: 'progress', updatedAt: 'SERVER_TIME' }
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'update',
      existing: { ...validBase, status: 'progress' },
      incoming: { ...validBase, title: 'Hacked Title', updatedAt: 'SERVER_TIME' }
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'create',
      incoming: { ...validBase, steps: new Array(15).fill({ label: 'x', date: 'y', detail: 'z', completed: true }) }
    }),
    'PERMISSION_DENIED'
  );
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'create',
      incoming: { ...validBase, title: 'A'.repeat(1000) }
    }),
    'PERMISSION_DENIED'
  );
});

test('Sanitizers clamp fields to blueprint limits and strip unsupported properties', () => {
  const dossier = buildDossierPayload(INITIAL_DOSSIERS[0], 'uid1');
  assert.equal(dossier.ownerId, 'uid1');
  assert.ok(Array.isArray(dossier.steps));

  const notif = buildNotificationPayload(INITIAL_NOTIFICATIONS[0], 'uid1');
  assert.equal('actionPrimary' in notif, false);
  assert.equal(notif.ownerId, 'uid1');

  const prefs = buildExportPreferencePayload({ ...INITIAL_EXPORT_SETTINGS, dpi: 9999 }, 'uid1');
  assert.equal(prefs.dpi, 600);

  const withPickup = buildDossierPayload(
    { ...INITIAL_DOSSIERS[0], centreRetrait: "Centre Spécial d'État Civil d'Akwa" },
    'uid1'
  );
  assert.equal(withPickup.centreRetrait, "Centre Spécial d'État Civil d'Akwa");
  assert.equal(
    evaluateRuleInvariants({
      auth: { uid: 'uid1', emailVerified: true },
      targetUserId: 'uid1',
      docId: 'dossier-1',
      operation: 'update',
      existing: { ...validBase, status: 'ready' },
      incoming: { ...validBase, status: 'ready', centreRetrait: "Centre Spécial d'État Civil d'Akwa", updatedAt: 'SERVER_TIME' }
    }),
    'ALLOW'
  );
});

