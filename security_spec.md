# Security Specification & Payload-First TDD

## 1. Data Invariants
1. A `/workers/{workerId}` document may only be created, read, or updated by the authenticated Firebase user whose `request.auth.uid == workerId`.
2. `uid`, `workerCode`, `email`, and `createdAt` on `/workers/{workerId}` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
3. Worker PII (`email`, `phone`) is strictly restricted to owner-only `get` access; collection-wide `list` on `/workers` is denied.
4. Every `/workers/{workerId}/jobs/{jobId}` document must satisfy the Master Gate (`exists(/databases/$(database)/documents/workers/$(workerId))` and `request.auth.uid == workerId`) and match `workerId == request.auth.uid`.
5. Job `status` transitions must follow valid progression (`pending` -> `accepted` or `declined`, `accepted` -> `completed`), and terminal states (`completed`, `declined`) cannot be modified afterward.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/write to `/workers/userA`.
2. Authenticated `userB` reading `/workers/userA` (PII leak attempt).
3. Authenticated `userA` listing `/workers` collection (scraping attempt).
4. `userA` creating `/workers/userA` with `uid: "userB"` (identity spoofing).
5. `userA` creating `/workers/userA` with an extra shadow field `isAdmin: true`.
6. `userA` creating `/workers/userA` with a 200-char phone number or invalid phone regex.
7. `userA` creating `/workers/userA` with spoofed past `createdAt` timestamp (`!= request.time`).
8. `userA` updating `/workers/userA` to mutate `email`, `uid`, or `createdAt`.
9. `userA` updating `/workers/userA` with negative `earningsToday: -500`.
10. `userA` creating `/workers/userA/jobs/bad..id` (invalid path ID poisoning).
11. `userA` updating a `completed` job back to `pending` (terminal state bypass).
12. `userB` reading or updating `/workers/userA/jobs/job1` (cross-tenant subcollection access).
