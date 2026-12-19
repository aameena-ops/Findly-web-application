/**
 * Payload-First Security TDD Test Suite for FINDLY Firestore Rules.
 * Verifies that all "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: string;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOW';
  payload?: Record<string, unknown>;
}

export const DIRTY_DOZEN_CASES: SecurityTestCase[] = [
  {
    id: 'DD-01',
    name: 'Unauthenticated report creation',
    collectionPath: '/reports/FND-9999',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'FND-9999', title: 'Lost Keys' },
  },
  {
    id: 'DD-02',
    name: 'Email spoof with email_verified=false',
    collectionPath: '/reports/FND-1001',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'Returned' },
  },
  {
    id: 'DD-03',
    name: 'Identity spoofing via mismatched ownerUid',
    collectionPath: '/reports/FND-9001',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'FND-9001', ownerUid: 'victim_uid', status: 'Open', visibility: 'campus' },
  },
  {
    id: 'DD-04',
    name: 'Shadow field injection (isVerified / adminNote)',
    collectionPath: '/reports/FND-9002',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'FND-9002', isVerified: true, adminNote: 'Bypassed' },
  },
  {
    id: 'DD-05',
    name: 'Self-assigned admin role in /users and /admins',
    collectionPath: '/admins/attacker_uid',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'attacker_uid', email: 'attacker@campus.edu' },
  },
  {
    id: 'DD-06',
    name: 'Non-owner PII read on /reports/{id}/contact/info',
    collectionPath: '/reports/FND-1001/contact/info',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-07',
    name: 'Non-admin read of archived report',
    collectionPath: '/reports/FND-ARCHIVED',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 'DD-08',
    name: 'Orphaned contact creation without parent report',
    collectionPath: '/reports/NONEXISTENT/contact/info',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { ownerUid: 'user_a', contactName: 'Test', contactEmail: 'test@campus.edu' },
  },
  {
    id: 'DD-09',
    name: 'Orphaned AI match referencing nonexistent report',
    collectionPath: '/matches/MCH-9001',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'MCH-9001', lostReportId: 'FND-0000', foundReportId: 'FND-1002' },
  },
  {
    id: 'DD-10',
    name: 'Terminal state bypass on Returned report by non-admin',
    collectionPath: '/reports/FND-1009',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'Open' },
  },
  {
    id: 'DD-11',
    name: 'Value poisoning with oversized title string',
    collectionPath: '/reports/FND-1001',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { title: 'X'.repeat(500) },
  },
  {
    id: 'DD-12',
    name: 'Client timestamp forgery on createdAt',
    collectionPath: '/reports/FND-9003',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00.000Z' },
  },
];
