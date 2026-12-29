# Security Specification – Aurevian Crestwood Academy Firestore Rules

## 1. Data Invariants
- Public catalog collections (`fee_structure`, `faqs`, `notices_public`, `gallery_albums`) are world-readable so parents can browse the site, but writable exclusively by verified school administrators (`isAdmin()`).
- Personally Identifiable Information (`admissions`, `enquiries`, `admins`) is never readable by anonymous or unrelated signed-in users.
- All document IDs are hardened against poisoning (`isValidId()` <= 128 chars, alphanumeric/underscore/hyphen).
- Every string field enforces strict `.size()` bounds matching `firebase-blueprint.json`.
- Timestamps (`createdAt`, `updatedAt`) are enforced against `request.time`.
- Shadow/extra fields are rejected on create (`hasOnly`) and update (`affectedKeys().hasOnly()`).
- Unverified email tokens (`email_verified != true`) are denied write access and admin privileges.

## 2. The "Dirty Dozen" Attack Payloads
1. Anonymous write to `/fee_structure/Playgroup` -> PERMISSION_DENIED.
2. Parent spoofing `ownerUid` to another user's UID on `/admissions/app_1` create -> PERMISSION_DENIED.
3. Unverified email matching admin address attempting `/faqs/f1` delete -> PERMISSION_DENIED.
4. Shadow field injection `{ isVerified: true }` on `/admissions/app_1` create -> PERMISSION_DENIED.
5. Parent attempting to self-approve admission `status: "Approved"` on `/admissions/app_1` update -> PERMISSION_DENIED.
6. Non-owner reading `/admissions/other_app` -> PERMISSION_DENIED.
7. Blanket list query on `/admissions` without owner filter -> PERMISSION_DENIED.
8. Non-admin reading `/enquiries/enq_1` containing parent phone number -> PERMISSION_DENIED.
9. Injecting a 2KB junk document ID into `/faqs/<2KB>` -> PERMISSION_DENIED.
10. Backdating `createdAt` to `2020-01-01` instead of `request.time` -> PERMISSION_DENIED.
11. Self-assigning `role: "Director"` in `/admins/{uid}` -> PERMISSION_DENIED.
12. Value poisoning on `/fee_structure/LKG` with `tuitionMonthly: "free"` or negative amount -> PERMISSION_DENIED.
