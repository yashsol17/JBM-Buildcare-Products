# JBM Buildcare Products — Project Memory (v1)

**Snapshot date:** 2026-08-06
**Purpose:** Full context dump for continuing this project in a fresh session. Supersedes `PROJECT_HANDOFF_PART1.md` (kept for history; this file is more current and far more detailed).

> ⚠️ This file contains **no real secrets** (API keys, passwords) — only *that* credentials exist and where they're configured. See "External Services" below for what still needs real values.

---

## 1. Project Overview

- **Client:** JBM Buildcare Products — a construction-chemicals manufacturer (brand: "Dolphin"). Products: bonding agents, ready-mix plaster, wall putty/primer, adhesives.
- **Deliverable:** Full-stack e-commerce site with public storefront + Admin/Manager back-office, replacing no prior system (greenfield build).
- **Audience:** Primarily mobile users; desktop/laptop secondary. All UI built mobile-first.
- **Repo location:** `C:\Users\yashr\Desktop\JBM-Buildcare Products` (**hyphenated** folder — this is the actual git repo with all code).
  - ⚠️ **Gotcha:** a *different*, similarly-named folder `C:\Users\yashr\Desktop\JBM Buildcare Products` (space, no hyphen) also exists and is this Claude session's default working directory — but it only contains loose assets (PDFs, images, brochures), **not the code**. Always use absolute paths into the hyphenated folder for anything code-related.

---

## 2. Tech Stack

- **Frontend:** Next.js 16.2.11 (App Router, Turbopack), React 19.2.4, TypeScript, Tailwind CSS v4, shadcn-style components on `@base-ui/react` primitives, `react-hook-form` + `zod` for forms, `lucide-react` icons.
- **Backend:** Express 5.2.1, Node.js, TypeScript (ESM, `NodeNext` module resolution — relative imports need explicit `.js` extensions).
- **Database:** PostgreSQL via Prisma ORM 6.19.3.
- **Auth:** JWT (access + refresh) in httpOnly cookies, bcrypt for passwords, Google Identity Services for OAuth.
- **Package manager:** pnpm, monorepo workspace (`pnpm-workspace.yaml`) with two packages: `backend` and `frontend`.
- **Validation:** Zod v4 everywhere (both backend request validation and frontend forms).
- **Email:** Resend.
- **Images:** Cloudinary.
- **PDF generation:** pdfkit.
- **CSV:** csv-parse / csv-stringify.
- **File uploads:** multer (memory storage, never touches disk).

---

## 3. Folder Structure

### Backend (`backend/src/`)
```
config/env.ts              Zod-validated environment config (single source of truth for all env vars)
constants/auth.constants.ts  Cookie names, OTP settings, refresh token TTL, staff invite expiry
database/prisma.ts          Prisma client singleton
middlewares/
  authenticate.ts            authenticate (401 if missing/invalid) + optionalAuthenticate (never rejects)
  authorize.ts                Role-allowlist middleware: authorize(...roles)
  requirePermission.ts        Permission-based middleware: requirePermission(permission)
  asyncHandler.ts              Wraps async route handlers so thrown errors reach errorHandler
  errorHandler.ts              Global error handler (ZodError -> 400, AppError -> its status, else 500)
  upload.ts                    imageUpload (multer, images only, 5MB) + csvUpload (multer, 2MB)
modules/
  auth/          auth.routes/controller/service/validation/utils/types.ts
  products/      products.* + categories.* (routes/controller/service/validation)
  users/         users.routes/controller/service/validation — Admin-only staff account management
  addresses/     addresses.routes/controller/service/validation
  cart/          cart.routes/controller/service/validation
  orders/        orders.routes/controller/service/validation
shared/
  errors/AppError.ts           AppError(message, statusCode, code) — code is machine-readable for frontend branching
  email/resend.client.ts       sendEmail() wrapper; dev-mode failures are logged not thrown
  email/templates.ts           verificationCodeEmail, passwordResetEmail, staffInviteEmail (shared HTML wrapper)
  cloudinary/cloudinary.client.ts   uploadImage(buffer, folder), deleteImage(publicId)
  permissions.ts                Permission type + ROLE_PERMISSIONS map + can(role, permission)
  pdf/invoice.ts                 buildInvoicePdf(order) -> PDFKit.PDFDocument
types/express.d.ts             Augments Express Request with `user?: {id, role}`
utils/
  otp.ts             generateOtp, hashOtp, verifyOtp (sha256-based)
  crypto.ts          sha256Hex, secureCompareHex, generateRandomToken
  slug.ts            slugify, generateUniqueSlug (retry-on-collision, reused everywhere incl. order numbers)
  cookies.ts         setAuthCookies, clearAuthCookies (httpOnly, SameSite=Lax, secure in prod)
  csv.ts             toCsv, parseCsv
app.ts / server.ts
```
Note: `modules/auth/{controllers,middleware,repositories,routes,services,types,validators}/` subdirectories exist but are **empty, unused scaffolding** left from before this build — the real files are flat inside `modules/auth/`. Don't be confused by them.

### Frontend (`frontend/`)
```
app/
  (auth)/            route group: layout.tsx (GoogleOAuthProvider) + login, register, verify-email,
                      forgot-password, reset-password pages
  (shop)/            route group: layout.tsx (StorefrontHeader) + homepage, products, products/[slug],
                      cart, checkout, orders, orders/[id]
  admin/             page.tsx (dashboard w/ links) + products, categories, inventory, staff, orders
  manager/           page.tsx (dashboard w/ links) + products, inventory, orders
                      (no categories or staff pages — Manager doesn't get those)
  layout.tsx         Root layout: AuthProvider > CartProvider, favicon metadata
  middleware.ts       Protects /admin/* and /manager/* by calling backend GET /auth/me with
                      forwarded cookies (NOT local JWT verification — avoids duplicating the JWT secret)
features/
  auth/       components, context/AuthContext.tsx, schemas, types, constants
  products/   components (ProductCard, VariantSelector, ProductManager, ProductForm, VariantManager,
              ImageManager, CategoryManager, InventoryManager, LowStockBadge), api, types, utils/format.ts
  cart/       context/CartContext.tsx, api, types
  addresses/  components/AddressForm.tsx, api, types
  orders/     components (OrderManager, OrderDetailView), api, types, utils/statusBadge.ts
  staff/      components/StaffManager.tsx, api, types
  shop/       components/StorefrontHeader.tsx
components/ui/   button, card, checkbox, input, label, separator, textarea (base-ui/react wrappers)
lib/api.ts        fetch wrapper: credentials:include, auto 401->refresh->retry once,
                   methods get/post/patch/del/upload(FormData)
lib/utils.ts      cn() (clsx + tailwind-merge)
public/
  favicon.ico + favicon-{32,180,192,512}.png   Dolphin icon, transparent background
  images/logos/dolphin-logo.png, images/backgrounds/auth-banner.png, plaster-texture.png
```

---

## 4. Database Schema (Prisma)

```prisma
enum Role { ADMIN MANAGER USER }

model User {
  id, firstName, lastName
  email (unique), phone (unique, optional)
  avatarUrl, passwordHash (nullable — Google-only users have none until they set one)
  googleId (unique, nullable)
  role (default USER), emailVerified, isActive, lastLoginAt, deletedAt
  relations: emailVerifications, passwordResets, sessions, products (createdBy),
             addresses, cart (1:1), orders
}

model EmailVerification { id, codeHash, attempts, consumedAt, expiresAt, userId -> User (cascade) }
model PasswordReset     { id, token (unique, hashed), expiresAt, userId -> User (cascade) }
model Session           { id, refreshToken (unique), expiresAt, userId -> User (cascade) }

enum ProductStatus { DRAFT ACTIVE ARCHIVED }
enum UnitType { KG GRAM LITRE ML PIECE }

model Category {
  id, name, slug (unique), description, isActive
  relations: products[]
}

model Product {
  id, name, slug (unique), description, status (default DRAFT)
  categoryId -> Category, createdById -> User
  deletedAt (soft delete)
  relations: variants[], images[]
}

model ProductVariant {
  id, productId -> Product (cascade)
  unit, value (Float, e.g. 40 for "40kg"), sku (unique), price (Decimal 10,2), stock (Int), isActive
  relations: cartItems[], orderItems[]
}

model ProductImage {
  id, productId -> Product (cascade), url, publicId (Cloudinary), position, isPrimary
}

model Address {
  id, userId -> User (cascade)
  label, fullName, phone, line1, line2, city, state, postalCode, country (default "India"), isDefault
  relations: orders[]
}

model Cart     { id, userId -> User (cascade, unique — 1:1), relations: items[] }
model CartItem { id, cartId -> Cart (cascade), variantId -> ProductVariant (cascade), quantity
                 @@unique([cartId, variantId]) }

enum OrderStatus { PENDING_PAYMENT CONFIRMED PROCESSING SHIPPED DELIVERED CANCELLED }

model Order {
  id, orderNumber (unique, format "JBM-YYYYMMDD-XXXX")
  userId -> User, status (default PENDING_PAYMENT), total (Decimal), notes
  shippingName/Phone/Line1/Line2/City/State/PostalCode/Country  — SNAPSHOT of address at order time
  addressId -> Address (SetNull, nullable — order survives address deletion)
  relations: items[]
}

model OrderItem {
  id, orderId -> Order (cascade), variantId -> ProductVariant (SetNull, nullable)
  productName, variantLabel, sku, unitPrice, quantity, lineTotal   — all SNAPSHOT fields
}
```

**Snapshot pattern** used deliberately: `OrderItem` copies product name/price/sku/variant label at order time so later product edits or deletions never rewrite historical order data. Same reasoning for the shipping-address fields on `Order` (copied from `Address`, not a live join).

Migrations applied so far (chronological): `init_auth`, `auth_models`, `otp_email_verification`, `product_catalog`, `orders_cart_addresses`.

---

## 5. API Reference

All routes mounted under `/api/v1`. Auth via httpOnly cookies (`accessToken`, `refreshToken`), not bearer tokens.

### `/auth`
| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/register` | none | Creates USER, sends OTP email, no tokens yet |
| POST | `/verify-email` | none | `{email, code}` → verifies, issues cookies |
| POST | `/resend-otp` | none | 60s cooldown |
| POST | `/login` | none | Blocks unverified (`EMAIL_NOT_VERIFIED`), Google-only accounts (`GOOGLE_ONLY`) |
| POST | `/google` | none | `{idToken}` — verifies via google-auth-library, links-by-email (case-normalized) or creates |
| POST | `/refresh` | cookie | Rotates refresh token |
| POST | `/logout` | cookie | Deletes session row |
| POST | `/forgot-password` | none | Generic response regardless of whether email exists (no enumeration) |
| POST | `/reset-password` | none | `{token, password}` — also used for staff account setup; invalidates all sessions |
| GET | `/me` | required | Returns current SafeUser |

### `/users` (Admin only — `authorize(ADMIN)`)
| Method | Path | Notes |
|---|---|---|
| GET | `/` | List all ADMIN/MANAGER accounts |
| POST | `/` | Create staff account, no password — emails "set up your account" link (7-day expiry) |
| PATCH | `/:id` | Change role/isActive; blocks self-modification; deactivating kills their sessions |

### `/products` (public GET, staff mutations via `requirePermission(MANAGE_PRODUCTS)`)
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/` | optional | Public sees only ACTIVE + active-category; staff (optionalAuthenticate + permission check) sees all |
| GET | `/inventory` | staff | Flat variant list, sorted stock ascending — **registered before `/:slug`** to avoid route collision |
| GET | `/inventory/export` | staff | CSV download |
| POST | `/inventory/import` | staff | CSV upload, matches by SKU, updates stock/price, returns `{updated, notFound, invalid}` |
| GET | `/:slug` | optional | Product detail |
| POST | `/` | staff | Create (with initial variants array) |
| PATCH \| DELETE | `/:id` | staff | Update / soft-delete |
| POST \| PATCH \| DELETE | `/:id/variants[/:variantId]` | staff | Blocks deleting the last variant |
| POST \| DELETE | `/:id/images[/:imageId]` | staff | multipart upload to Cloudinary |

### `/categories` (public GET, mutations Admin-only)
GET `/` (optional auth — staff sees inactive too) · POST/PATCH/DELETE `/[:id]` (`authorize(ADMIN)`). DELETE blocked if the category still has products.

### `/addresses` (all routes `authenticate`, scoped to `req.user.id`)
GET `/` · POST `/` · PATCH `/:id` · DELETE `/:id`. Setting `isDefault:true` clears it on the user's other addresses.

### `/cart` (all routes `authenticate`, scoped to caller's own cart)
GET `/` · POST `/items` (increments if variant already present) · PATCH `/items/:itemId` · DELETE `/items/:itemId`. Every mutation validates against live stock.

### `/orders` (all routes `authenticate`)
| Method | Path | Notes |
|---|---|---|
| GET | `/` | Customer sees own orders; staff (`MANAGE_ORDERS`) sees all. Query: `status`, `search` (order number, contains/case-insensitive), `page`, `limit` |
| POST | `/` | Checkout — `{addressId}` or `{newAddress}`, optional `notes`. Atomic transaction: re-validates stock, decrements it, snapshots order items, generates order number, clears cart |
| GET | `/:id` | Owner or staff only |
| GET | `/:id/invoice` | Owner or staff — streams a PDF (pdfkit) |
| POST | `/:id/buy-again` | Owner only — re-adds items to cart at *current* price/stock, partial-success tolerant |
| PATCH | `/:id/cancel` | Owner only, only while `PENDING_PAYMENT`/`CONFIRMED`, restores stock |
| PATCH | `/:id/status` | Staff only (`MANAGE_ORDERS`) — any non-finalized status; `CANCELLED` restores stock; blocked once `DELIVERED`/`CANCELLED` |

---

## 6. Auth System (detail)

- **Register:** email/password → 6-digit OTP (sha256-hashed at rest, 10 min expiry, max 5 attempts, 60s resend cooldown) emailed via Resend → verify → session issued.
- **Google Sign-In:** Google Identity Services on frontend → ID token → verified server-side (`google-auth-library`, audience-checked). Account linking: look up by `googleId` first, then by **lowercased** email (bug fixed — see §11) to link to an existing password account without creating a duplicate. New Google signups get `emailVerified: true` automatically.
- **Sessions:** JWT access token (15 min) + refresh token (7 days), both in httpOnly, `SameSite=Lax` cookies (not localStorage) — `secure` flag only in production. Refresh rotates the token (old session row deleted, new one created) on every use.
- **Forgot/reset password:** `PasswordReset` model, sha256-hashed token, 60 min expiry for normal resets; resetting a password invalidates **all** of that user's sessions (force re-login everywhere).
- **Staff invite (Admin-creates-staff):** Same `PasswordReset` mechanism but 7-day expiry and a different email template (`staffInviteEmail`) — Admin never sees or sets the new person's password.
- **Dev-mode convenience:** when `NODE_ENV !== "production"`, OTP codes, password-reset links, and staff invite links are also printed to the backend console — since Resend's sandbox can only deliver to the account owner's own email until a domain is verified. This is explicitly gated off in production.

### RBAC / Permissions (`shared/permissions.ts`)
```ts
Permission = "MANAGE_PRODUCTS" | "MANAGE_ORDERS" | "MANAGE_USERS" | "VIEW_REPORTS"
ADMIN:   all four
MANAGER: MANAGE_PRODUCTS, MANAGE_ORDERS
USER:    none
```
`can(role, permission)` is the single source of truth — used by `requirePermission()` middleware and by frontend/backend code that needs to branch on "is this a staff request" (`isStaffRequest` helper pattern, duplicated per-controller where needed).

---

## 7. Frontend Architecture Decisions

- **State:** React Context (`AuthContext`, `CartContext`) — **not** Redux, despite `@reduxjs/toolkit` being present as a dependency (deliberate simplicity choice; noted as available if a future need justifies it).
- **Provider nesting:** `AuthProvider > CartProvider` — Cart depends on Auth (only fetches when a user is logged in; clears when they log out).
- **API client (`lib/api.ts`):** single fetch wrapper, `credentials: "include"`, auto-retries once on 401 via `/auth/refresh`. Separate `upload()` method for `FormData` (skips JSON stringify/Content-Type so the browser sets the multipart boundary).
- **File downloads (CSV export, PDF invoice):** plain `<a href>` tags, not fetch+blob — relies on `SameSite=Lax` cookies being sent on top-level navigation, sidesteps CORS entirely.
- **Shared admin/manager components:** `ProductManager` and `OrderManager` are single components rendered identically from both `/admin/*` and `/manager/*` routes — no duplication. `CategoryManager` and `StaffManager` are Admin-only, not rendered under `/manager`.
- **Route groups:** `(auth)` and `(shop)` — groups don't affect URLs, just let each area share a layout (Google OAuth provider / storefront header respectively).
- **`useSearchParams()` + Suspense:** Next.js requires a Suspense boundary around any client component using `useSearchParams()`. Pattern used throughout: a thin server `page.tsx` wraps the real client component in `<Suspense>` (see `verify-email`, `reset-password`, `orders/[id]`).
- **Controlled-input bug pattern to avoid:** an `<Input defaultValue={x}>` that can be updated from outside (e.g. after a save) needs `key={`${id}-${x}`}` to force a clean remount — otherwise base-ui logs an "uncontrolled FieldControl changing default value" warning (hit and fixed in `VariantManager`, `InventoryManager`).
- **Currency formatting:** `Intl.NumberFormat("en-IN", {style:"currency", currency:"INR"})` — always ₹.
- **Brand color:** `#214B8F` (blue), used consistently across all UI.

---

## 8. External Services — Status (no secret values stored here)

| Service | Status | What's configured | What's still needed |
|---|---|---|---|
| **Google OAuth** | Working | `GOOGLE_CLIENT_ID` in both backend `.env` and frontend `.env.local` | Consent screen may still be in "Testing" mode — needs publishing to Production for non-whitelisted users (unconfirmed whether done) |
| **Resend** (email) | Working | `RESEND_API_KEY`, `EMAIL_FROM` in backend `.env` | No verified sending domain yet — can only deliver to the Resend account owner's own email (`yashrs1777@gmail.com`) until a domain is verified at resend.com/domains |
| **Cloudinary** (images) | Working | `CLOUDINARY_CLOUD_NAME/API_KEY/API_SECRET` in backend `.env` | Nothing pending — confirmed working end-to-end including real product photo uploads |

All three follow the same handoff pattern: placeholder value + `# TODO` comment in `.env` until the user supplied the real one via chat.

**Known production-readiness gap:** `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` in backend `.env` are still the original placeholder strings (`your_super_secret_access_key` etc.) — must be replaced with strong random secrets before any real deployment.

---

## 9. Bugs Found & Fixed During This Build

1. **Google account-linking case-sensitivity** — `payload.email` from Google wasn't lowercased before the account-linking lookup/creation, while normal registration always lowercases. A casing mismatch could've silently created a duplicate account instead of linking. Fixed by normalizing to lowercase in `googleAuth()`.
2. **Missing `.js` extensions on relative imports** — backend uses `NodeNext` module resolution (required for ESM + `tsc build` + `node dist/server.js`), but the original scaffold's imports lacked the `.js` extensions that convention requires. `tsx` (dev mode) tolerated it silently; `pnpm build` would have failed in production. Fixed across the whole backend.
3. **Base-UI "uncontrolled FieldControl" warning** — `defaultValue`-based inputs whose value could change externally (price/stock fields in `VariantManager`, stock in `InventoryManager`) needed a value-keyed `key` prop to force remount instead of relying on `defaultValue` updates.
4. **Express 5 stricter `req.params` typing** — `req.params.x` is typed `string | string[]`, requiring explicit `as string` casts in every controller using route params (Express 4 didn't have this).
5. **Favicon opaque white background** — the source logo PNG had an *opaque* white fill, not transparency, which showed as an ugly white box in dark browser tab themes. Fixed via chroma-key transparency processing (white → alpha 0) before generating favicon sizes.
6. **Two nearly-identical project folders** (see §1) caused early confusion about where the real code lives — not a code bug, but a recurring environment gotcha worth remembering.

---

## 10. Known Test/Demo Accounts (in the dev database right now)

| Email | Role | Password | Notes |
|---|---|---|---|
| `curltester@example.com` | ADMIN | `NewPassword456` | Left in DB deliberately for ongoing testing |
| `managertester@example.com` | MANAGER | `NewPassword456` | Left in DB deliberately for ongoing testing |

All other test accounts created during verification passes (e.g. `ordertest@example.com`, `rbactest@example.com`, `newmanager@example.com`) were deleted immediately after use — cleanup discipline followed throughout.

**Seed data** (`backend/prisma/seed.ts`, idempotent — safe to re-run): 3 categories (Bonding Agents, Ready-Mix Plaster, Wall Putty & Primer) + 3 placeholder products (Vivalite Gypsobond, Dolphin Ready Mix [renamed to "Dolphin Ready Mix Plaster" by the user via the admin UI], Asipex Wall Putty), each with realistic size variants. **Explicitly placeholder** — the client hasn't sent real catalog data yet.

---

## 11. Coding Standards & Conventions

- **Layered backend:** `routes → controller → service → Prisma`, one module folder per domain. Zod validation happens at the controller boundary; services hold business logic and all Prisma calls.
- **`AppError(message, statusCode, code)`** — the `code` field is machine-readable so the frontend can branch on specific failures (`EMAIL_NOT_VERIFIED`, `INSUFFICIENT_STOCK`, `CANNOT_CANCEL`, etc.) rather than string-matching messages.
- **Snapshot anything historical** — order items, shipping addresses on orders. Never let a later edit silently rewrite past records.
- **Soft delete** for `Product` (`deletedAt`); `User.deletedAt` exists in the schema but isn't wired into any flow yet.
- **Money math** always via `Prisma.Decimal` methods (`.mul`, `.add`), never floating-point multiplication — avoids precision bugs.
- **Reuse over duplication:** `generateUniqueSlug()` pattern reused for products, categories, and adapted for order numbers; `ROLE_PERMISSIONS`/`can()` is the single permission source of truth; shared `ProductManager`/`OrderManager` components for Admin+Manager.
- **Minimal comments** — only for non-obvious *why*, never restating *what*.
- **No test suite exists** — not requested at any point.
- **`tsc --noEmit`** run on both backend and frontend after every meaningful change; zero tolerance for typecheck errors before calling a task done.
- **Verification discipline:** every feature was verified live (curl against the real running backend, or in-browser `fetch` when UI click automation proved unreliable in this environment) — not just typechecked. Test data cleaned up immediately after.

---

## 12. Operational Notes for This Environment

- **The user runs both dev servers themselves** in their own terminals (`pnpm dev` — backend on port 5000, frontend on port 3000). Claude does **not** start competing background dev servers — doing so once caused a real port conflict + corrupted `.next` build cache from two frontend instances running simultaneously.
- **Prisma Client regeneration on Windows requires the backend to be fully STOPPED, not restarted.** The native query-engine DLL stays locked by any running process (old *or* newly-restarted), so a plain restart never releases the lock — must explicitly stop, regenerate, then the user restarts.
- When schema changes require new required env vars, add placeholder values to `.env` **before** asking the user to restart, or their restart will crash on missing config.

---

## 13. Chronological Build Summary (what shipped, in order)

1. **Auth system** — register/OTP-verify/login, Google Sign-In, JWT cookie sessions, refresh/logout, forgot/reset password, RBAC scaffolding (roles + permissions), route protection middleware (backend `authorize`/`requirePermission`, frontend `middleware.ts`). Verified live with real Google + Resend credentials.
2. **Product & Inventory module** — Categories, Products, size/weight Variants, Cloudinary image uploads, public storefront listing/detail pages, Admin/Manager product management UI, dedicated Inventory page with low-stock badges, CSV export/import for bulk stock/price updates.
3. **Staff management** — Admin-only UI to create Admin/Manager accounts (passwordless invite via email), list/deactivate/change role, self-modify guard.
4. **Post-login landing fix** — customers now land on `/products` instead of the placeholder `/` homepage.
5. **Orders module** — persistent Cart, Address book, Checkout (no payment gateway yet — orders start `PENDING_PAYMENT`), customer order history + detail + self-cancel, staff order management with status workflow, new site-wide `StorefrontHeader`/nav (didn't exist before).
6. **Favicon** — replaced default Next.js favicon with the Dolphin brand icon, fixed transparency.
7. **Order extras** — "Buy Again" (re-adds items at current price/stock, partial-success tolerant), downloadable PDF order invoice (customer + staff), staff search-by-order-number.

---

## 14. Pending / Future Work (explicitly identified, not yet built)

1. **Payments** — real gateway integration (Razorpay/Stripe/etc. — not yet chosen). This is the next major deferred piece; orders currently stop at `PENDING_PAYMENT` and staff confirm payment manually offline.
2. **GST-compliant tax invoice** — current invoice is a plain order receipt, deliberately *not* claiming GST compliance since no real GSTIN/HSN/tax-rate data exists yet. Needs real tax registration details from the client.
3. **Resend domain verification** — required before real customers (not just the account owner) can receive emails.
4. **Google OAuth consent screen → Production** — needs confirming/doing so non-whitelisted users can use Google Sign-In.
5. **Replace placeholder JWT secrets** before any real deployment.
6. Stock movement audit log / history (who changed what, when) — suggested, not built.
7. Full product-catalog CSV import (current import only updates stock/price on existing SKUs, doesn't create new products).
8. Admin-configurable low-stock threshold (currently a hardcoded constant, `LOW_STOCK_THRESHOLD = 10`).
9. Real homepage build-out — current `/` is a minimal placeholder deliberately deferred in favor of redirecting customers straight to `/products`.
10. Standalone "My Addresses" account page — address book currently only reachable inline during checkout.
11. Order editing after placement — currently only cancel is possible, no item modification.
12. **Real product catalog data from the client** — everything shown right now is placeholder/demo data inspired by the brochure.
