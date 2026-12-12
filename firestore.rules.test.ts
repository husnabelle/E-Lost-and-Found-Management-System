/**
 * Firestore Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Designed for @firebase/rules-unit-testing against firestore.rules
 */
export const dirtyDozenCases = [
  { name: '1. Self-Role Escalation on /users create', expected: 'PERMISSION_DENIED' },
  { name: '2. Profile Role Tampering on /users update', expected: 'PERMISSION_DENIED' },
  { name: '3. Cross-User PII Read on /users/{otherUid}', expected: 'PERMISSION_DENIED' },
  { name: '4. Verification Answer Snooping on /items/{id}/private/verification', expected: 'PERMISSION_DENIED' },
  { name: '5. PDPA Sensitive Photo Leak (isSensitive: true with photoUrl)', expected: 'PERMISSION_DENIED' },
  { name: '6. Shadow Field Injection (ghost key isVerified)', expected: 'PERMISSION_DENIED' },
  { name: '7. Orphan Claim Injection (non-existent itemId)', expected: 'PERMISSION_DENIED' },
  { name: '8. Pre-Approved Claim Bypass (status: Approved on create)', expected: 'PERMISSION_DENIED' },
  { name: '9. Claim Queue Scraping (unscoped list on /claims)', expected: 'PERMISSION_DENIED' },
  { name: '10. Student Approving Own Claim', expected: 'PERMISSION_DENIED' },
  { name: '11. Terminal State Reopening (Collected -> Pending)', expected: 'PERMISSION_DENIED' },
  { name: '12. Client Timestamp Forgery (createdAt != request.time)', expected: 'PERMISSION_DENIED' },
];
