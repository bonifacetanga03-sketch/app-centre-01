/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CivilNotification, Dossier, ExportSettings } from '../utils/civilRegistry.ts';

/**
 * Schema bounds synchronized verbatim with firebase-blueprint.json & firestore.rules.
 */
export const SCHEMA_BOUNDS = {
  idPattern: /^[a-zA-Z0-9_\-]+$/,
  referencePattern: /^#[A-Z0-9\-]+$/,
  maxIdLength: 80,
  maxUidLength: 128,
  maxTitleLength: 160,
  maxMessageLength: 600,
  maxCentreLength: 160,
  maxStepsCount: 10,
  minDpi: 150,
  maxDpi: 600,
  minWatermark: 10,
  maxWatermark: 90
} as const;

export function clampStr(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function sanitizeId(rawId: string, fallbackPrefix = 'item'): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, SCHEMA_BOUNDS.maxIdLength);
  return cleaned || `${fallbackPrefix}-${Date.now()}`;
}

export function sanitizeReference(rawRef: string): string {
  const upper = rawRef.trim().toUpperCase().replace(/[^#A-Z0-9\-]/g, '');
  const withHash = upper.startsWith('#') ? upper : `#${upper}`;
  const clamped = withHash.slice(0, 40);
  return SCHEMA_BOUNDS.referencePattern.test(clamped) ? clamped : '#BUNEC-DLA1-2025-0000';
}

export function buildDossierPayload(dossier: Dossier, ownerId: string) {
  const id = sanitizeId(dossier.id, 'dossier');
  const allowedTypes = ['Naissance', 'Mariage', 'Décès', 'Coutumier'] as const;
  const normalizedType = (allowedTypes as readonly string[]).includes(dossier.type)
    ? dossier.type
    : 'Naissance';
  const allowedStatus = ['ready', 'progress', 'archived'] as const;
  const normalizedStatus = (allowedStatus as readonly string[]).includes(dossier.status)
    ? dossier.status
    : 'progress';

  const safeSteps = (dossier.steps || [])
    .slice(0, SCHEMA_BOUNDS.maxStepsCount)
    .map((s) => ({
      label: clampStr(s.label || 'Étape enregistrée', 200),
      date: clampStr(s.date || 'En cours', 40),
      detail: clampStr(s.detail || 'Centre d\'état civil de Douala', 200),
      completed: Boolean(s.completed)
    }));

  if (safeSteps.length === 0) {
    safeSteps.push({
      label: 'Demande enregistrée',
      date: 'Aujourd\'hui',
      detail: 'Portail Citoyen Douala',
      completed: true
    });
  }

  const payload: Record<string, unknown> = {
    id,
    ownerId: clampStr(ownerId, SCHEMA_BOUNDS.maxUidLength),
    reference: sanitizeReference(dossier.reference),
    title: clampStr(dossier.title || 'Acte d\'état civil', SCHEMA_BOUNDS.maxTitleLength),
    type: normalizedType,
    titulaire: clampStr(dossier.titulaire || 'Citoyen Douala', SCHEMA_BOUNDS.maxTitleLength),
    dateDepot: clampStr(dossier.dateDepot || 'Aujourd\'hui', 40),
    centre: clampStr(dossier.centre || 'Mairie de Douala 1er', SCHEMA_BOUNDS.maxCentreLength),
    status: normalizedStatus,
    statusLabel: clampStr(dossier.statusLabel || 'En traitement', 40),
    progressPercent: Math.max(0, Math.min(100, Number(dossier.progressPercent) || 0)),
    steps: safeSteps
  };

  if (dossier.centreRetrait) {
    payload.centreRetrait = clampStr(dossier.centreRetrait, SCHEMA_BOUNDS.maxCentreLength);
  }
  if (dossier.currentStepLabel) {
    payload.currentStepLabel = clampStr(dossier.currentStepLabel, 160);
  }
  if (dossier.actRef) {
    payload.actRef = sanitizeReference(dossier.actRef);
  }

  return payload;
}

export function buildNotificationPayload(notif: CivilNotification, ownerId: string) {
  const id = sanitizeId(notif.id, 'notif');
  const payload: Record<string, unknown> = {
    id,
    ownerId: clampStr(ownerId, SCHEMA_BOUNDS.maxUidLength),
    title: clampStr(notif.title || 'Notification BUNEC', 160),
    message: clampStr(notif.message || 'Mise à jour de votre dossier.', SCHEMA_BOUNDS.maxMessageLength),
    timeAgo: clampStr(notif.timeAgo || 'À l\'instant', 40),
    category: ['urgent', 'demarches', 'infos'].includes(notif.category) ? notif.category : 'demarches',
    group: ['today', 'yesterday', 'this-week'].includes(notif.group) ? notif.group : 'today',
    unread: Boolean(notif.unread),
    accentColor: clampStr(notif.accentColor || '#007A3D', 20),
    tag: clampStr(notif.tag || 'BUNEC DOUALA', 60),
    icon: clampStr(notif.icon || 'notifications', 40)
  };

  if (notif.actRef) {
    payload.actRef = sanitizeReference(notif.actRef);
  }

  return payload;
}

export function buildExportPreferencePayload(settings: ExportSettings, ownerId: string) {
  const allowedFormats = ['pdfa', '2ddoc', 'xml', 'tiff'] as const;
  return {
    ownerId: clampStr(ownerId, SCHEMA_BOUNDS.maxUidLength),
    format: (allowedFormats as readonly string[]).includes(settings.format) ? settings.format : 'pdfa',
    dpi: Math.max(SCHEMA_BOUNDS.minDpi, Math.min(SCHEMA_BOUNDS.maxDpi, Number(settings.dpi) || 300)),
    palette: clampStr(settings.palette || 'Vert-Rouge-Jaune officiel BUNEC', 100),
    enable2DDoc: Boolean(settings.enable2DDoc),
    enableBUNEC: Boolean(settings.enableBUNEC),
    watermarkOpacity: Math.max(
      SCHEMA_BOUNDS.minWatermark,
      Math.min(SCHEMA_BOUNDS.maxWatermark, Number(settings.watermarkOpacity) || 40)
    ),
    antiCopyWarning: Boolean(settings.antiCopyWarning),
    otpEncryption: Boolean(settings.otpEncryption),
    maskFiliation: Boolean(settings.maskFiliation),
    linkValidity: clampStr(settings.linkValidity || '30 jours', 80)
  };
}

/**
 * Pure rule evaluator used for local TDD checks mirroring firestore.rules invariants.
 */
export function evaluateRuleInvariants(params: {
  auth: { uid: string; emailVerified: boolean } | null;
  targetUserId: string;
  docId: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  incoming?: Record<string, unknown>;
  existing?: Record<string, unknown>;
  profileExists?: boolean;
}): 'ALLOW' | 'PERMISSION_DENIED' {
  const { auth, targetUserId, docId, operation, incoming, existing, profileExists = true } = params;
  if (!auth || !auth.emailVerified) return 'PERMISSION_DENIED';
  if (auth.uid !== targetUserId) return 'PERMISSION_DENIED';

  if (operation !== 'list') {
    if (!SCHEMA_BOUNDS.idPattern.test(targetUserId) || targetUserId.length > 128) return 'PERMISSION_DENIED';
    if (!SCHEMA_BOUNDS.idPattern.test(docId) || docId.length > SCHEMA_BOUNDS.maxIdLength) return 'PERMISSION_DENIED';
  }

  if (operation === 'list') {
    if (existing?.ownerId !== auth.uid) return 'PERMISSION_DENIED';
    return 'ALLOW';
  }

  if (operation === 'get' || operation === 'delete') return 'ALLOW';

  if (!profileExists || !incoming) return 'PERMISSION_DENIED';
  if (incoming.ownerId !== auth.uid) return 'PERMISSION_DENIED';
  if (incoming.id !== docId) return 'PERMISSION_DENIED';

  const allowedKeys = new Set([
    'id', 'ownerId', 'reference', 'title', 'type', 'titulaire',
    'dateDepot', 'centre', 'centreRetrait', 'status', 'statusLabel', 'progressPercent',
    'currentStepLabel', 'actRef', 'steps', 'createdAt', 'updatedAt'
  ]);
  for (const key of Object.keys(incoming)) {
    if (!allowedKeys.has(key)) return 'PERMISSION_DENIED';
  }

  if (typeof incoming.title !== 'string' || incoming.title.length > SCHEMA_BOUNDS.maxTitleLength) {
    return 'PERMISSION_DENIED';
  }
  if (!Array.isArray(incoming.steps) || incoming.steps.length < 1 || incoming.steps.length > SCHEMA_BOUNDS.maxStepsCount) {
    return 'PERMISSION_DENIED';
  }
  if (incoming.createdAt !== 'SERVER_TIME' || incoming.updatedAt !== 'SERVER_TIME') {
    if (operation === 'create') return 'PERMISSION_DENIED';
  }

  if (operation === 'update') {
    if (!existing) return 'PERMISSION_DENIED';
    if (existing.status === 'archived') return 'PERMISSION_DENIED';
    if (incoming.ownerId !== existing.ownerId || incoming.id !== existing.id || incoming.createdAt !== existing.createdAt) {
      return 'PERMISSION_DENIED';
    }
    if (incoming.updatedAt !== 'SERVER_TIME') return 'PERMISSION_DENIED';
    const updatable = new Set(['centreRetrait', 'status', 'statusLabel', 'progressPercent', 'currentStepLabel', 'steps', 'actRef', 'updatedAt']);
    for (const key of Object.keys(incoming)) {
      if (incoming[key] !== existing[key] && !updatable.has(key)) {
        return 'PERMISSION_DENIED';
      }
    }
  }

  return 'ALLOW';
}
