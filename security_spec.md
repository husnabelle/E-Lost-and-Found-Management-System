# CampusFind Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Identity Integrity**: Every user profile, item report, private verification doc, claim, and audit log must bind its `uid`/`reporterUid`/`claimantUid`/`actorUid` strictly to `request.auth.uid` on creation, and these ownership fields are immutable after creation.
2. **No Self-Assigned Privileges**: A user registering `/users/{userId}` can only assign `role: 'student'` unless they are the verified bootstrapped admin (`alyaahusna151105@gmail.com` with `email_verified == true`). Only admins can promote/demote roles.
3. **PII & Secret Isolation**:
   - `/users/{userId}` contains email PII and is readable only by the owner or Security/Admin.
   - `/items/{itemId}/private/verification` contains the secret ownership `privateAnswer` and `custodyNotes` and is readable only by Security/Admin or the item's `reporterUid`.
   - PDPA sensitive items (`isSensitive: true`) must enforce `photoUrl == ""` on creation.
4. **Relational Integrity**:
   - Creating a claim requires `exists(/databases/$(database)/documents/items/$(incoming().itemId))` and `incoming().status == 'Pending'`.
   - Creating `/items/{itemId}/private/verification` verifies the parent item exists (or is created in the same batch via `getAfter`).
5. **Terminal State Locking**:
   - Items in `'Returned'` or `'Expired'` cannot be modified by non-admins.
   - Claims in `'Rejected'` or `'Collected'` cannot be modified by non-admins.
6. **Temporal Integrity & Path Hardening**:
   - All `createdAt` and `updatedAt` fields must equal `request.time`.
   - Every document ID variable matches `^[a-zA-Z0-9_\-]+$` and `<= 128` chars.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Role Escalation**: Student sends `POST /users/{uid}` with `role: "admin"`. -> `PERMISSION_DENIED`
2. **Profile Role Tampering**: Student sends `UPDATE /users/{uid}` changing `role` to `"security"`. -> `PERMISSION_DENIED`
3. **Cross-User PII Read**: Student A sends `GET /users/{studentB_uid}` to harvest email. -> `PERMISSION_DENIED`
4. **Verification Answer Snooping**: Student A sends `GET /items/{itemId}/private/verification` for an item reported by Student B. -> `PERMISSION_DENIED`
5. **PDPA Photo Leak**: User creates item with `isSensitive: true` and non-empty `photoUrl`. -> `PERMISSION_DENIED`
6. **Shadow Field Injection**: User creates item with extra `"isVerified": true` field. -> `PERMISSION_DENIED`
7. **Orphan Claim Injection**: Student creates claim with non-existent `itemId: "non-existent-id"`. -> `PERMISSION_DENIED`
8. **Pre-Approved Claim Bypass**: Student creates claim with `status: "Approved"`. -> `PERMISSION_DENIED`
9. **Claim Queue Scraping**: Student runs `LIST /claims` without filtering `claimantUid == auth.uid`. -> `PERMISSION_DENIED`
10. **Student Approving Own Claim**: Student sends `UPDATE /claims/{claimId}` setting `status: "Approved"`. -> `PERMISSION_DENIED`
11. **Terminal State Reopening**: Security officer updates a `'Collected'` claim back to `'Pending'`. -> `PERMISSION_DENIED`
12. **Client Timestamp Forgery**: User creates item with backdated `createdAt` instead of server `request.time`. -> `PERMISSION_DENIED`
