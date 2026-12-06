# Security Specification — নিবাস উইন্টার ফ্যাশন (Nibas Winter Fashion)

## 1. Data Invariants
1. **Admin-Only Catalog Mutations**: Only authenticated, email-verified admins (bootstrapped `hostelzenbd@gmail.com` or members in `/admins/{uid}`) may create, update, or delete `/products/{productId}`.
2. **Public Catalog Readability**: `/products/{productId}` contains zero PII and is publicly readable (`get`, `list`) so visitors can browse the storefront.
3. **Order PII Isolation**: `/orders/{orderId}` contains customer `phone` and `address`; `get` and `list` are strictly restricted to `resource.data.userId == request.auth.uid` or `isAdmin()`.
4. **Order Integrity & Status Locking**: Users may only create orders for their own `request.auth.uid` with initial `status == 'Confirmed'` and server timestamp `request.time`. Terminal order states (`Delivered`, `Cancelled`) cannot be modified by non-admins.
5. **No Self-Assigned Admin Roles**: Users cannot create or modify their own document in `/admins/{uid}` unless they are already verified admins.
6. **Immutable Audit Fields & Strict Keys**: `createdAt`, `createdBy`/`userId` are immutable; all incoming payloads must match exact required/allowed keys (`hasAll` + `hasOnly`) and bounded field sizes.

## 2. Dirty Dozen Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Unauthenticated Product Write**: Anonymous client attempts `setDoc(/products/p1, ...)`.
2. **Non-Admin Product Create**: Verified non-admin user attempts `setDoc(/products/p1, ...)`.
3. **Spoofed Unverified Admin Email**: User with `email == 'hostelzenbd@gmail.com'` and `email_verified == false` attempts product write.
4. **Self-Privilege Escalation**: Non-admin user attempts `setDoc(/admins/{myUid}, { role: 'super_admin' })`.
5. **Product Shadow Field Injection**: Admin attempts `setDoc(/products/p1, { ..., ghostField: true })`.
6. **Negative / Invalid Price**: Admin attempts `setDoc(/products/p1, { ..., price: -50 })`.
7. **ID Poisoning**: Admin attempts `setDoc(/products/bad$id_over_128_chars..., ...)`.
8. **Order PII Blanket List**: Authenticated non-admin attempts `getDocs(collection(db, 'orders'))` without matching `userId`.
9. **Order Identity Spoofing**: Authenticated user attempts `setDoc(/orders/o1, { userId: 'victim_uid', ... })`.
10. **Order Status Shortcutting**: Customer attempts `setDoc(/orders/o1, { status: 'Delivered', ... })` on create, or updates status after creation.
11. **Timestamp Forgery**: Client sends `createdAt: new Date('2020-01-01')` instead of `serverTimestamp()`.
12. **Terminal State Tampering**: Customer attempts to alter an order whose existing `status == 'Delivered'`.
