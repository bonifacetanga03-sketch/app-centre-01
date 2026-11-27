# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Strict Ownership & Email Verification**: Every document under `/users/{userId}` (profiles, dossiers, notifications, preferences) requires `request.auth != null`, `request.auth.uid == userId`, and `request.auth.token.email_verified == true`.
2. **Master Gate Relational Sync**: Every subcollection write (`dossiers`, `notifications`, `preferences`) verifies that the parent `/users/{userId}` profile document exists (`exists(...)`) before permitting creation or update.
3. **Path Variable Hardening**: Every single-document operation (`get`, `create`, `update`, `delete`) validates `isValidId(userId)` and `isValidId(docId)` matching `^[a-zA-Z0-9_\\-]+$` and max 128 characters. `allow list` rules never call `isValidId(docId)`, `get()`, or `exists()`.
4. **Temporal & Identity Immutability**: `createdAt` and `ownerId`/`uid` must equal `request.time` and `request.auth.uid` on `create`, and must remain immutable (`incoming().field == existing().field`) on `update`, while `updatedAt == request.time`.
5. **Terminal State Locking**: Once a `DossierRecord` reaches `status == 'archived'`, no further mutations are permitted.
6. **Bounded Arrays & String Lengths**: `steps` in `DossierRecord` is bounded to `1..10` items with validated structure on `steps[0]`; all strings enforce strict `.size()` bounds synchronized with `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Denied)
1. **Unauthenticated Read**: `GET /users/uid1/dossiers/d1` with `auth = null` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoofing**: `CREATE /users/uid1` with `auth.uid = 'uid1'`, `email_verified = false` -> `PERMISSION_DENIED`.
3. **Cross-User PII Access**: `GET /users/uid2` as `auth.uid = 'uid1'` -> `PERMISSION_DENIED`.
4. **Blanket List Scraping**: `LIST /users/uid1/dossiers` as `auth.uid = 'uid2'` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection (Create)**: `CREATE /users/uid1/dossiers/d1` containing extra field `isAdmin: true` -> `PERMISSION_DENIED` (blocked by `keys().hasOnly(...)`).
6. **Shadow Update Attack**: `UPDATE /users/uid1/dossiers/d1` modifying `ownerId` or adding `verifiedByAdmin: true` -> `PERMISSION_DENIED` (blocked by `affectedKeys().hasOnly(...)`).
7. **ID Poisoning**: `CREATE /users/uid1/dossiers/../../evil` or 500-char ID -> `PERMISSION_DENIED` (blocked by `isValidId`).
8. **Client-Spoofed Timestamp**: `CREATE /users/uid1/dossiers/d1` with `createdAt: "2020-01-01"` instead of `request.time` -> `PERMISSION_DENIED`.
9. **Owner Spoofing**: `CREATE /users/uid1/dossiers/d1` with `ownerId: "uid2"` as `auth.uid = 'uid1'` -> `PERMISSION_DENIED`.
10. **Terminal State Mutation**: `UPDATE /users/uid1/dossiers/d_arch` where `existing.status == 'archived'` -> `PERMISSION_DENIED`.
11. **Unbounded Array / Denial of Wallet**: `CREATE /users/uid1/dossiers/d1` with 25 `steps` or a 10KB `title` -> `PERMISSION_DENIED`.
12. **Type Poisoning on Whitelisted Update Key**: `UPDATE /users/uid1/notifications/n1` setting `unread: "yes"` instead of boolean -> `PERMISSION_DENIED` (blocked by `isValidNotification(incoming())`).
