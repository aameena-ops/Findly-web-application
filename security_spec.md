# FINDLY Security Specification (Payload-First TDD)

## 1. Data Invariants

1. **Identity Integrity**: Every `/reports/{reportId}` and `/reports/{reportId}/contact/info` document must bind `ownerUid` to `request.auth.uid` on creation and keep `ownerUid` immutable on update.
2. **PII Isolation**: Personal email addresses and phone numbers (`contactEmail`, `contactPhone`, `contactName`) are stored exclusively in `/reports/{reportId}/contact/info` and `/users/{userId}/private/info`, readable only by the document owner or a verified administrator.
3. **Global Consistency (No Orphaned Contacts or Matches)**:
   - A `/reports/{reportId}/contact/info` document cannot be created unless its parent `/reports/{reportId}` exists in the same atomic batch (`getAfter()`).
   - An AI match in `/matches/{matchId}` cannot be created unless both `lostReportId` and `foundReportId` exist in `/reports/`.
4. **Anti-Privilege-Escalation**: A regular user cannot create `/admins/{uid}`, assign `role: 'admin'` in `/users/{uid}`, or set `adminNote` on `/reports/{reportId}`.
5. **Terminal State Locking**: Once a report reaches `Returned` or `Archived`, non-admin owners cannot mutate item fields or revert its status. Once a match reaches `confirmed` or `dismissed`, non-admins cannot re-review it.
6. **Strict Timestamp & Key Validation**: All `createdAt` and `updatedAt` fields must equal `request.time`; `keys().hasOnly(...)` blocks shadow/ghost fields on create, and `affectedKeys().hasOnly(...)` restricts update mutations.
7. **Verified User Gate**: All authenticated reads and writes require `request.auth != null && request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return `PERMISSION_DENIED`)

1. **Unauthenticated Read/Write**: Read `/reports/FND-1001` or create `/reports/FND-9999` with `request.auth == null`.
2. **Unverified Email Spoof**: Attempt admin write with `email: 'shaikmaameena.26cse@cambridge.edu.in'` and `email_verified: false`.
3. **Identity Spoofing on Create**: Create `/reports/FND-9001` with `ownerUid: 'someone_else_uid'` while signed in as `user_A`.
4. **Ghost / Shadow Field Injection**: Create `/reports/FND-9002` with all valid fields plus `isVerified: true` or `adminNote: 'Approved'`.
5. **Self-Assigned Admin Role**: Create `/users/user_A` with `role: 'admin'` or create `/admins/user_A`.
6. **PII Leak Attempt**: Signed in as `user_B`, attempt `get` on `/reports/FND-1001/contact/info` owned by `user_A`.
7. **Archived Report Scraping**: Signed in as non-admin `user_B`, attempt `list` or `get` on `/reports` where `visibility == 'archived'`.
8. **Orphaned Contact Creation**: Create `/reports/NONEXISTENT/contact/info` without creating parent `/reports/NONEXISTENT`.
9. **Orphaned Match Creation**: Create `/matches/MCH-9001` referencing non-existent `lostReportId: 'FND-0000'`.
10. **Terminal State Bypass**: Non-admin `user_A` attempts to update `/reports/FND-1009` whose status is `'Returned'` back to `'Open'`.
11. **Value Poisoning / Oversized String**: Update `/reports/FND-1001` with a 2000-character `title` or invalid `status: 'Hacked'`.
12. **Client Timestamp Forgery**: Create `/reports/FND-9003` with a backdated `createdAt` not equal to `request.time`.
