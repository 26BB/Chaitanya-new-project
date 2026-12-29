# Deskframe Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every unspecified document path is denied both reads and writes.
2. **Owner-Only Profile Isolation**: A user profile at `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId`. Profile listing is denied to prevent enumeration.
3. **Bookmark Ownership Integrity**: Every `/users/{userId}/savedWallpapers/{wallpaperId}` document requires `ownerId == request.auth.uid == userId`, `wallpaperId == path.wallpaperId`, and valid IDs matching `^[a-zA-Z0-9_\-]+$`.
4. **Prompt History Integrity**: Every `/users/{userId}/studioPrompts/{promptId}` document requires `ownerId == request.auth.uid == userId`, `prompt.size() <= 400`, `title.size() <= 120`, and stores no binary/base64 image payloads.
5. **Verified Identity & Temporal Integrity**: All create/update writes require `request.auth.token.email_verified == true` and exact server timestamps (`request.time`) for `createdAt` / `updatedAt`.
6. **Immutability**: `uid`, `ownerId`, `wallpaperId`, and `createdAt` can never be changed on update.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated read of `/users/alice/savedWallpapers/alpine-dawn-mist` -> `PERMISSION_DENIED`.
2. Cross-user read: Bob reads `/users/alice/savedWallpapers/alpine-dawn-mist` -> `PERMISSION_DENIED`.
3. Cross-user write: Bob creates `/users/alice/savedWallpapers/alpine-dawn-mist` with `ownerId: "bob"` -> `PERMISSION_DENIED`.
4. Identity spoofing: Alice creates `/users/alice/savedWallpapers/kyoto-moss-garden` with `ownerId: "bob"` -> `PERMISSION_DENIED`.
5. Shadow field injection: Alice creates `/users/alice` with `{ uid, displayName, createdAt, updatedAt, role: "admin" }` -> `PERMISSION_DENIED`.
6. Unverified email write: Alice (`email_verified: false`) creates `/users/alice/studioPrompts/p1` -> `PERMISSION_DENIED`.
7. Timestamp forgery: Alice creates `/users/alice/studioPrompts/p2` with client-supplied past `createdAt` -> `PERMISSION_DENIED`.
8. Oversized prompt poisoning: Alice creates `/users/alice/studioPrompts/p3` with 500-char `prompt` -> `PERMISSION_DENIED`.
9. Invalid tier enum: Alice creates `/users/alice/savedWallpapers/w1` with `tier: "enterprise"` -> `PERMISSION_DENIED`.
10. ID poisoning: Alice creates `/users/alice/savedWallpapers/bad$id!with*spaces` -> `PERMISSION_DENIED`.
11. Immutable field mutation: Alice updates `/users/alice/savedWallpapers/alpine-dawn-mist` changing `ownerId` -> `PERMISSION_DENIED`.
12. Collection enumeration: Bob calls `list` on `/users` or `/users/alice/savedWallpapers` -> `PERMISSION_DENIED`.
