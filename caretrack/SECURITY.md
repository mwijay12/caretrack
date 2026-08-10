# CareTrack Security & Performance Documentation

## 🛡️ Security Hardening

### 1. Authentication & Authorization
- **Firebase Auth**: User identity verified via Firebase Auth tokens with 1-hour auto-refresh cycle.
- **RBAC Custom Claims**: User roles (`manager` or `assistant`) encoded in Firebase Custom Claims and assigned server-side via `/api/admin/set-role`.
- **Role Guards**: Client-side `AuthGuard` and `useAuthContext` enforce permissions. Sensitive pages (`/dashboard/accounts`, `/dashboard/audit`, `/dashboard/export`) restrict access to Managers only.
- **Next.js Middleware**: Restricts unauthorized route access and attaches security headers to all requests.

### 2. Firestore Security Rules
- **Access Control**: Published at `firestore.rules`.
- **RBAC Rules**: `children`, `staff`, `settings`, `reportTemplates` allow writes only for Managers.
- **Immutable Audit Trail**: `auditLogs` collection allows append-only creates for authenticated users with size limits (<= 15 fields). Updates and deletes are explicitly denied (`allow update, delete: if false;`).
- **Default Deny**: Unmatched document paths are denied by default (`match /{document=**} { allow read, write: if false; }`).

### 3. Firebase Storage Security Rules
- **File Validation**: Published at `storage.rules`.
- **Size Limits**: Images capped at 5MB, documents at 10MB, exports at 20MB.
- **MIME Type Matching**: Strict content-type inspection for images (`image/.*`) and document formats (`pdf`, `doc`, `docx`, `csv`).

### 4. API Rate Limiting & Input Sanitization
- **Rate Limiting**: Token-bucket algorithm applied to admin API routes (`/api/admin/set-role`) to prevent brute-force attacks (10 requests/min per IP). Returns HTTP 429 Too Many Requests.
- **HTML Sanitization**: All form entries sanitized via `lib/utils/sanitizer.ts` (`stripHtml` and `hasSuspiciousContent`) to neutralize XSS payload injections before write.

### 5. HTTP Security Headers & Content Security Policy (CSP)
- `Content-Security-Policy`: Restricts scripts, styles, fonts, frames, and connect endpoints to self, Google Fonts, Sentry, and Firebase domains.
- `X-Frame-Options: DENY`: Protects against clickjacking attacks.
- `X-Content-Type-Options: nosniff`: Prevents MIME-sniffing exploits.
- `Referrer-Policy: strict-origin-when-cross-origin`: Controls referrer leakage.
- `Permissions-Policy`: Disables unused APIs (camera, microphone, geolocation, payment).
- `Strict-Transport-Security`: Forces HTTPS connections (`max-age=31536000`).

---

## ⚡ Performance Optimization

### 1. Query Bounds & Pagination
- All Firestore reads use explicit limits (`limit(500)` for children, `limit(200)` for staff, `limit(100)` for reports, `limit(20)` per page for audit logs) to prevent uncontrolled memory consumption.

### 2. Virtual List Rendering
- **TanStack Virtual**: Large datasets (`children` and `staff` lists) use windowing virtualization (`VirtualChildrenList.tsx` and `VirtualStaffList.tsx`) for 60fps smooth scrolling with minimal DOM node count.

### 3. Image Optimization
- Client-side image compression using HTML5 Canvas (`compressImage`) runs before all upload operations, ensuring image uploads remain under 500KB.

### 4. Memory Leak Prevention
- `useEffect` cleanup routines with cancellation flags (`cancelled = true`) implemented across all data-fetching hooks (`useAuditLog`, `useDataExport`, `useAlerts`, `useGlobalSearch`, `useChildTimeline`).
