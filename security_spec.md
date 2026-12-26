# Security Specification — Diwan Atelier Client Dashboard

## Data Invariants
1. A studio profile at `/studios/{ownerId}` can only be created/updated/deleted by the authenticated, email-verified user whose `uid == ownerId` (or an admin).
2. A studio profile is publicly readable (`get`) only when `isPublished == true`. Private/draft studios are readable only by their owner or admin.
3. A portfolio project at `/studios/{ownerId}/projects/{projectId}` requires the parent studio document to exist and must carry `ownerId == ownerId`. It inherits public read visibility strictly from its parent studio's `isPublished` flag.
4. A commission inquiry at `/studios/{ownerId}/inquiries/{inquiryId}` contains PII (`clientName`, `clientEmail`, `location`, `notes`). It may be created by any visitor on a published studio with `status == 'new'`, but read/list/update/delete are strictly restricted to the studio owner or admin.
5. Global `/site/showcase` pointer can only be modified by verified admins (`isAdmin()`), never by arbitrary studio buyers.
6. All `createdAt` and `updatedAt` fields must equal `request.time`. `ownerId` and `createdAt` are immutable after creation.

## Dirty Dozen Adversarial Payloads
1. **Cross-Tenant Studio Hijack**: User B updates `/studios/userA` -> DENIED.
2. **Ghost Field Injection (Studio)**: User A creates studio with `isAdmin: true` -> DENIED by `hasOnly()`.
3. **Spoofed Owner ID**: User A creates `/studios/userA/projects/p1` with `ownerId: "userB"` -> DENIED.
4. **Unverified Admin Email Spoof**: Caller with `email: "kurdkodofficial@gmail.com"` and `email_verified: false` writes `/site/showcase` -> DENIED.
5. **PII Inquiry Scrape**: Signed-in User B calls `list` on `/studios/userA/inquiries` -> DENIED.
6. **Public Draft Leak**: Unauthenticated visitor gets `/studios/userA` where `isPublished == false` -> DENIED.
7. **Orphaned Project**: User A creates `/studios/userA/projects/p1` when `/studios/userA` does not exist -> DENIED.
8. **Invalid Category Poisoning**: User A creates project with `category: "Hack"` -> DENIED by enum allowlist.
9. **Oversized String / Resource Poisoning**: User A submits `heroHeadlineEn` with 10,000 characters -> DENIED by `.size() <= 600`.
10. **ID Poisoning**: Creating project with 200-char ID or spaces -> DENIED by `isValidId()`.
11. **Inquiry Status Tampering on Create**: Visitor submits inquiry with `status: "reviewed"` -> DENIED.
12. **Client Timestamp Spoofing**: Submitting `createdAt: "2020-01-01"` -> DENIED by `== request.time`.
