# JBM Buildcare Products — Project Memory (v4)

**Snapshot date:** 2026-08-10
**Purpose:** Full context dump for continuing this project in a fresh session. Supersedes `PROJECT_MEMORY_v3.md` (kept for history — read v3 only if you need what changed between snapshots; this file is self-contained and more current).

> ⚠️ This file contains **no real secrets** (API keys, passwords) — only *that* credentials exist and where they're configured. See `backend/.env.example` and `frontend/.env.example` (new this pass) for the exact variable names each app needs.

---

## 1. Project Overview

- **Client:** JBM Buildcare Products — a construction-chemicals manufacturer (brand: "Dolphin"). Products: bonding agents, ready-mix plaster, wall putty/primer, adhesives.
- **Deliverable:** Full-stack e-commerce site with public storefront + Admin/Manager back-office, replacing no prior system (greenfield build).
- **Audience:** Primarily mobile users; desktop/laptop secondary. All UI built mobile-first.
- **Repo location:** `C:\Users\yashr\Desktop\JBM-Buildcare Products` (**hyphenated** folder — this is the actual git repo with all code).
  - ⚠️ **Gotcha:** a *different*, similarly-named folder `C:\Users\yashr\Desktop\JBM Buildcare Products` (space, no hyphen) also exists and is this Claude session's default working directory — but it only contains loose assets (PDFs, images, brochures), **not the code**. Always use absolute paths into the hyphenated folder for anything code-related.

---

## 2. Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, shadcn-style components on `@base-ui/react` primitives (`Checkbox`, `Button`, etc.), `react-hook-form` + `zod` for forms, `lucide-react` icons.
- **Backend:** Express 5, Node.js, TypeScript (ESM, `NodeNext` module resolution — relative imports need explicit `.js` extensions).
- **Database:** PostgreSQL via Prisma ORM 6.19.3.
- **Auth:** JWT (access + refresh) in httpOnly cookies, bcrypt for passwords, Google Identity Services for OAuth.
- **Payments:** Razorpay (Orders API + Checkout widget + webhooks), official `razorpay` Node SDK on the backend, no npm package on the frontend (widget script loaded externally from Razorpay's own fixed CDN URL).
- **Package manager:** pnpm, monorepo workspace (`pnpm-workspace.yaml`) with two packages: `backend` and `frontend`.
- **Validation:** Zod v4 everywhere. **New this pass:** a shared validation module (`backend/src/shared/validation/patterns.ts`, mirrored on the frontend as `frontend/lib/validation.ts`) is now the single source for person-name, phone, email, postal-code and free-text rules — see §9.
- **Email:** Resend.
- **Images:** Cloudinary.
- **PDF generation:** pdfkit.
- **CSV:** csv-parse / csv-stringify.
- **File uploads:** multer (memory storage, never touches disk) — image filter is now an explicit JPEG/PNG/WEBP/GIF allowlist, not a broad `image/*` wildcard (see §9).
- **Security middleware — new this pass:** `helmet` (security headers) and `express-rate-limit` (per-route brute-force protection on auth endpoints). See §9.

---

## 3. Folder Structure

### Backend (`backend/src/`)
```
config/env.ts              Zod-validated environment config (single source of truth for all env vars)
constants/
  auth.constants.ts          Cookie names, OTP settings, refresh token TTL, staff invite expiry
  inventory.constants.ts     DEFAULT_LOW_STOCK_THRESHOLD (10) + isLowStock() helper
  crm.constants.ts           ABANDONED_CART_HOURS, CART_REMINDER_COOLDOWN_HOURS,
                              REVIEW_REQUEST_DELAY_DAYS, VIP_MIN_LIFETIME_SPEND,
                              AT_RISK_DAYS_SINCE_LAST_ORDER
database/prisma.ts          Prisma client singleton
middlewares/
  authenticate.ts            authenticate (401 if missing/invalid) + optionalAuthenticate (never rejects)
  authorize.ts                Role-allowlist middleware: authorize(...roles)
  requirePermission.ts        requirePermission(permission) — single permission required
                                requireAnyPermission(...permissions) — NEW, passes if caller holds ANY
                                listed permission (used where one endpoint serves two capabilities)
  asyncHandler.ts              Wraps async route handlers so thrown errors reach errorHandler
  errorHandler.ts              Global error handler (ZodError -> 400, AppError -> its status, else 500) —
                                confirmed it never leaks stack traces to the client, only console.error's server-side
  upload.ts                    imageUpload (multer, JPEG/PNG/WEBP/GIF allowlist — NOT image/* wildcard
                                anymore, see §9 — 5MB) + csvUpload (multer, 2MB)
  rateLimit.ts                 NEW. globalRateLimit (300 req/15min, all routes) +
                                createAuthRateLimit(limit, windowMinutes) factory — each auth-sensitive
                                route gets its OWN limiter instance, not a shared one (see bug list, §11)
modules/
  auth/          auth.routes/controller/service/validation/utils/types.ts
                 NEW endpoints: PATCH /me (self-service profile update), POST /me/avatar (Cloudinary
                 avatar upload). registerSchema now requires phone + acceptedTerms.
  products/      products.* + categories.* (routes/controller/service/validation)
                 PRODUCT_INCLUDE now exported (reused by crm.service.ts's cross-sell query)
  users/         users.routes/controller/service/validation — Admin-only staff account management
  addresses/     addresses.routes/controller/service/validation
  cart/          cart.routes/controller/service/validation
  orders/        orders.routes/controller/service/validation — updateOrderStatus now also sets
                 Order.deliveredAt when transitioning to DELIVERED
  payments/      payments.routes/controller/service
  reports/       reports.routes/controller/service
  contact/       contact.routes/controller/service
  quotes/        quotes.routes/controller/service
  crm/           NEW MODULE. crm.routes/controller/service/validation — see §7
  reviews/       NEW MODULE. reviews.routes/controller/service/validation — see §8
shared/
  errors/AppError.ts
  email/resend.client.ts
  email/templates.ts           All user/catalog-sourced fields now passed through escapeHtml() before
                                interpolation — see §9 (this was a real, fixed vulnerability)
  cloudinary/cloudinary.client.ts   uploadImage(buffer, folder), deleteImage(publicId)
  permissions.ts                NEW SHAPE (was a static ROLE_PERMISSIONS map in v3 — now DB-driven):
                                 ALL_PERMISSIONS, DEFAULT_MANAGER_PERMISSIONS, can(subject, permission),
                                 effectivePermissions(subject) — see §6
  stock/stockMovement.ts        NEW. recordStockMovement(), listStockMovements() — see §6
  crm/crmActivity.ts            NEW. recordCrmActivity(), listCrmActivity() — mirrors stockMovement.ts's
                                 snapshot-everything pattern, for CRM audit trail
  validation/patterns.ts        NEW. personNameSchema, phoneSchema, optionalPhoneSchema, emailSchema,
                                 postalCodeSchema, freeTextSchema(max, min), passwordSchema — see §9
  pdf/invoice.ts                 buildInvoicePdf(order) — now also embeds the Dolphin mark logo
                                  (backend/assets/dolphin-mark.png, resolved relative to the module so it
                                  works from both src/ and compiled dist/) beside the company name
utils/
  otp.ts, crypto.ts, slug.ts, csv.ts, cookies.ts (unchanged)
  escapeHtml.ts                 NEW. Escapes &<>"' before interpolating user text into HTML emails
app.ts                Now: helmet() (with crossOriginResourcePolicy: cross-origin — see §9 gotcha),
                       globalRateLimit, express.json/urlencoded capped at 1mb, trust proxy set in prod
assets/dolphin-mark.png   NEW. 128px downscaled copy of the brand mark for the PDF invoice (kept
                          separate from frontend/public's copy — tsc doesn't copy public/ into dist/)
```
Note: `modules/auth/{controllers,middleware,repositories,routes,services,types,validators}/` empty scaffolding subdirectories still exist, still unused — real files are flat inside `modules/auth/`.

### Frontend (`frontend/`)
```
app/
  (auth)/            layout.tsx (GoogleOAuthProvider) + login, register, verify-email,
                      forgot-password, reset-password — every card now shows the brand logo on mobile
                      (the desktop brand panel is lg:-only, so mobile previously had zero branding)
  (shop)/            layout.tsx now renders <AccountCompletionGate /> between header and content —
                      homepage, products, products/[slug] (now renders <FrequentlyBoughtTogether />),
                      cart, checkout (redirects to /thank-you/:id now, not /orders/:id?new=1),
                      orders, orders/[id], addresses, contact, terms, privacy, refund-policy,
                      profile/ (NEW — see §5), thank-you/[orderId]/ (NEW — see §8)
  admin/             page.tsx + products, categories, inventory (+ StockHistory), staff, orders,
                      quotes, crm/ (NEW — see §7)
  manager/           page.tsx + products, inventory, orders, quotes, crm/ (NEW — see §7)
                      (still no categories/staff pages — Manager/Admin remain exact-role areas)
  layout.tsx         Root layout: AuthProvider > CartProvider
  middleware.ts       Unchanged — still protects /admin/* and /manager/* via backend GET /auth/me;
                       still flagged for eventual Next.js 16 proxy.ts migration, non-urgent
features/
  auth/       NEW components: PolicyModal.tsx (T&C/Privacy consent popup — links out to /terms and
              /privacy rather than duplicating their text), CompleteAccountModal.tsx (fills the
              phone/consent gap Google Sign-In and legacy accounts leave — see §5)
  profile/    NEW FEATURE. components/ProfileForm.tsx (name/phone/avatar/terms editing),
              components/LocationSummaryCard.tsx (default-address summary + link to /addresses),
              api/profile.api.ts (updateProfile, uploadAvatar)
  crm/        NEW FEATURE. components/ (CrmOverviewCards, CustomerList [shared by both Manager and
              Admin CRM pages — expandable rows show order history AND reviews], AbandonedCartsPanel,
              ReviewRequestsPanel, RecentReviewsPanel [Admin-only], CrmActivityLog [Admin-only]),
              api/crm.api.ts, types/crm.types.ts
  reviews/    NEW FEATURE. components/ReviewForm.tsx (interactive star rating + comment, reused by
              both the Thank You page and — via the same component — anywhere else a review prompt
              is needed), api/reviews.api.ts, types/review.types.ts
  products/   NEW: components/FrequentlyBoughtTogether.tsx (real order-co-occurrence cross-sell,
              wired into the product detail page)
  shop/       components/StorefrontHeader.tsx — substantially redone this pass:
                - taller (py-4/py-5 vs. previous py-3), Dolphin mark + wordmark + tagline
                  ("Where Future Meets Innovation") via components/ui/brand-logo.tsx
                - faint construction-blueprint watermark (extracted from the client's own marketing
                  banner image) fading into the header background on desktop (xl:+ only)
                - soft box-shadow replacing the old hard border-b
                - "Signed in as X" is now a Link to /profile, with an orange dot/badge when
                  phone or terms-acceptance is missing
              components/AccountCompletionGate.tsx — NEW. Shows a persistent banner + auto-opens
                CompleteAccountModal when a logged-in user is missing phone or terms consent;
                replaces the earlier MissingPhoneBanner.tsx (deleted, folded into this)
components/ui/
  brand-logo.tsx   NEW. <BrandLogo size markOnly withDivider tagline priority /> — single source
                   for the Dolphin mark + wordmark, used in header/footer/auth cards/dashboards
  (button, card, checkbox, input, label, separator, textarea unchanged)
lib/
  api.ts        API_BASE_URL now EXPORTED (was a private const duplicated in 2 other files — see §9/§11)
  validation.ts  NEW. Client-side mirrors of backend/src/shared/validation/patterns.ts —
                 NAME_PATTERN/ERROR, PHONE_PATTERN/ERROR, POSTAL_CODE_PATTERN/ERROR,
                 isValidName(), isValidPhone(), PASSWORD_LETTER_ERROR, PASSWORD_NUMBER_ERROR
public/images/
  logos/dolphin-mark.png          NEW. Circular mark only, cropped+transparent from dolphin-logo.png
  backgrounds/construction-blueprint.png   NEW. Extracted crane/building line art from auth-banner.png
.env.example        NEW (frontend and backend both) — documents every env var actually read by the
                     code, no real values
next.config.ts       images.remotePatterns now also allows lh3.googleusercontent.com (Google-sourced
                      avatars) alongside the existing res.cloudinary.com
```

---

## 4. Database Schema (Prisma) — full current state

```prisma
enum Role { ADMIN MANAGER USER }

/// ADMIN implicitly has every Permission regardless of what's stored on the
/// row; USER never has any. MANAGER is driven entirely by the per-account
/// `permissions` array — this is a DB-driven model now, not a static map
/// (see §6 — this changed since v3).
enum Permission {
  MANAGE_PRODUCTS
  MANAGE_INVENTORY   // NEW — split out of MANAGE_PRODUCTS this pass
  MANAGE_ORDERS
  MANAGE_USERS
  VIEW_REPORTS
  MANAGE_CRM         // NEW — gates the whole CRM/"Sales Manager" module
}

model User {
  id, firstName, lastName
  email (unique), phone (unique, optional — see §5, mandatory going forward but
                          nullable at the DB level for legacy/Google accounts)
  avatarUrl, avatarPublicId (NEW — Cloudinary publicId for self-uploaded avatars only;
                              null for Google-sourced ones, which live on Google's own CDN)
  passwordHash (nullable), googleId (unique, nullable)
  role (default USER), permissions Permission[] (default [])
  emailVerified, termsAcceptedAt (NEW, nullable — null = not yet accepted, gates the shop)
  isActive, lastLoginAt, deletedAt
  relations: emailVerifications, passwordResets, sessions, products (createdBy), addresses,
             cart (1:1), orders, quoteRequests, stockMovements (NEW),
             reviews (NEW), crmActivityActedOn (NEW), crmActivityAsCustomer (NEW)
}

model EmailVerification { id, codeHash, attempts, consumedAt, expiresAt, userId -> User (cascade) }
model PasswordReset     { id, token (unique, hashed), expiresAt, userId -> User (cascade) }
model Session           { id, refreshToken (unique), expiresAt, userId -> User (cascade) }

enum ProductStatus { DRAFT ACTIVE ARCHIVED }
enum UnitType { KG GRAM LITRE ML PIECE }

model Category { id, name, slug (unique), description, isActive, relations: products[] }

model Product {
  id, name, slug (unique), description, status (default DRAFT)
  categoryId -> Category, createdById -> User, deletedAt (soft delete)
  relations: variants[], images[]
}

model ProductVariant {
  id, productId -> Product (cascade)
  unit, value (Float), sku (unique), price (Decimal 10,2), stock (Int), isActive
  lowStockThreshold Int?  // NEW — per-variant admin-settable override; null falls back to
                          // DEFAULT_LOW_STOCK_THRESHOLD (10). Per-VARIANT not per-product deliberately
                          // (a 1kg bag and a 40kg drum have very different "running low" thresholds)
  relations: cartItems[], orderItems[], stockMovements[] (NEW)
}

model ProductImage { id, productId -> Product (cascade), url, publicId, position, isPrimary }

enum StockChangeReason { MANUAL_EDIT CSV_IMPORT VARIANT_CREATED ORDER_PLACED ORDER_CANCELLED }

/// NEW MODEL. Append-only audit trail of every stock change — see §6.
model StockMovement {
  id, variantId -> ProductVariant (SetNull, nullable)
  productName, variantLabel, sku   // snapshot, survives variant deletion
  previousStock, newStock, change
  reason StockChangeReason, note (nullable)
  userId -> User (SetNull, nullable — null means customer-driven, e.g. an order placed), userName (snapshot)
  createdAt
}

enum CrmActivityAction { CART_REMINDER_SENT REVIEW_REQUEST_SENT }

/// NEW MODEL. Audit trail of Sales-Manager customer-facing actions — Admin's
/// "CRM monitoring" system. Same snapshot-everything pattern as StockMovement.
model CrmActivityLog {
  id, action CrmActivityAction
  userId -> User (SetNull, nullable, relation "CrmActivityActor"), userName (snapshot)
  customerId -> User (SetNull, nullable, relation "CrmActivityCustomer"),
    customerName, customerEmail (snapshot)
  targetId (the cart or order id acted on), note (nullable), createdAt
}

model Address {
  id, userId -> User (cascade)
  label, fullName, phone, line1, line2, city, state, postalCode, country (default "India"), isDefault
  relations: orders[]
}

model Cart {
  id, userId -> User (cascade, unique — 1:1)
  reminderSentAt DateTime?  // NEW — set when a Sales Manager sends an abandoned-cart reminder;
                            // also means Cart.updatedAt bumps on send, so a just-reminded cart drops
                            // out of the "abandoned" list until the 24h window passes again (see §11)
  relations: items[]
}
model CartItem { id, cartId -> Cart (cascade), variantId -> ProductVariant (cascade), quantity
                 @@unique([cartId, variantId]) }

enum OrderStatus { PENDING_PAYMENT CONFIRMED PROCESSING SHIPPED DELIVERED CANCELLED }
enum PaymentMethod { ONLINE OFFLINE }
enum PaymentStatus { PENDING SUCCESS FAILED }

model Order {
  id, orderNumber (unique, format "JBM-YYYYMMDD-XXXX")
  userId -> User, status (default PENDING_PAYMENT), total (Decimal), notes
  shippingName/Phone/Line1/Line2/City/State/PostalCode/Country  — SNAPSHOT, staff-editable
  addressId -> Address (SetNull, nullable)
  paymentMethod PaymentMethod (default OFFLINE)
  deliveredAt DateTime?       // NEW — set once, the moment status -> DELIVERED (distinct from
                              // updatedAt, which also moves on unrelated edits). Anchors review-request timing
  reviewRequestSentAt DateTime?  // NEW
  relations: items[], payments[], review (NEW, 1:1 optional)
}

model OrderItem {
  id, orderId -> Order (cascade), variantId -> ProductVariant (SetNull, nullable)
  productName, variantLabel, sku, unitPrice, quantity, lineTotal   — all SNAPSHOT
}

/// NEW MODEL. One review per order — captured either on the post-checkout
/// Thank You page or later via the review-request email. Not gated on
/// DELIVERED status (the Thank You page fires right after checkout).
model Review {
  id, orderId -> Order (cascade, @unique — one review per order), userId -> User (cascade)
  rating Int (1-5), comment String? (max 1000 chars), createdAt
}

model Payment {
  id, orderId -> Order (cascade)
  provider (default "razorpay"), providerOrderId (unique), providerPaymentId (nullable)
  status PaymentStatus (default PENDING), amount, failureReason, refundedAt (nullable)
}

enum QuoteStatus { PENDING CONTACTED CLOSED }
model QuoteRequest { id, userId -> User (cascade), contactName, contactPhone, contactEmail,
                      companyName (nullable), notes (nullable), status, relations: items[] }
model QuoteRequestItem { id, quoteRequestId -> QuoteRequest (cascade), productName, variantLabel, sku, quantity }
```

**Migrations applied since v3** (chronological): `stock_audit_and_granular_permissions`, `backfill_manager_permissions`, `inventory_permission_and_low_stock_threshold`, `crm_module`, `profile_photo_terms_reviews`. (Full list from project start is in `backend/prisma/migrations/`.)

---

## 5. Auth System — mandatory phone + Terms/Privacy consent (NEW this pass)

- **Registration now requires:** `firstName`, `lastName` (letters/spaces/hyphens/apostrophes only — see §9), `email`, **`phone`** (exactly 10 digits — was previously not collected at all), `password` (min 8, now also requires at least one letter and one number), and **`acceptedTerms: true`** (checkbox in the register form; clicking the policy text opens `PolicyModal`, which links out to `/terms`/`/privacy` rather than duplicating their content inline).
- **The gap Google Sign-In leaves:** Google never provides a phone number or Terms/Privacy consent, and this requirement was added after real accounts already existed. `CompleteAccountModal` (in `features/auth/components/`) auto-opens once per session for any logged-in user missing either field, collecting just what's missing via the same `PATCH /auth/me` endpoint (extended to accept `phone` and `acceptedTerms`). `AccountCompletionGate` (in `features/shop/components/`, mounted in the `(shop)` layout) coordinates the modal + a persistent orange banner that reopens it if dismissed without completing. Skipped on `/profile` itself, which has the same fields built into the page.
- **`/profile` page (NEW):** `ProfileForm` (editable first/last name, phone, avatar photo upload via Cloudinary with a hover-camera-icon affordance, terms-acceptance section if not yet accepted, read-only email) + `LocationSummaryCard` (shows the default saved address with a link to `/addresses` — deliberately does NOT duplicate address CRUD, just summarizes and links out).
- **Avatar upload:** `POST /auth/me/avatar` (multipart, `imageUpload` middleware — JPEG/PNG/WEBP/GIF only, 5MB cap). Old self-uploaded avatar's Cloudinary asset is deleted on re-upload (tracked via `avatarPublicId`); Google-sourced avatars have no `avatarPublicId` so there's nothing to clean up on our side.
- **Header integration:** "Signed in as X" is now a `Link` to `/profile` (was static text) with a small orange dot (desktop) / "Complete profile" badge (mobile dropdown) when phone or terms is missing.

---

## 6. RBAC / Permissions — now DB-driven per-account, not a static map (changed since v3)

v3 documented a fixed `ROLE_PERMISSIONS` map (`MANAGER: MANAGE_PRODUCTS, MANAGE_ORDERS`, hardcoded). **That's no longer how it works.** Current model (`shared/permissions.ts`):

```ts
Permission = "MANAGE_PRODUCTS" | "MANAGE_INVENTORY" | "MANAGE_ORDERS" | "MANAGE_USERS" | "VIEW_REPORTS" | "MANAGE_CRM"
ALL_PERMISSIONS = [all six]
DEFAULT_MANAGER_PERMISSIONS = ["MANAGE_PRODUCTS", "MANAGE_INVENTORY", "MANAGE_ORDERS"]  // starting point only

can(subject, permission):
  ADMIN -> always true
  USER  -> always false
  MANAGER -> subject.permissions.includes(permission)   // per-account array, Admin-editable anytime
```

- Admin grants/revokes individual permissions per Manager from the **Staff page** (`/admin/staff`) — a checkbox per permission, each with a one-line description (`PERMISSION_DESCRIPTIONS` in frontend `auth.types.ts`). Revocation is immediate (permissions are read from the DB on every authenticated request via `authenticate.ts`'s `loadUser`, not baked into the JWT).
- **`MANAGE_PRODUCTS` was split into `MANAGE_PRODUCTS` + `MANAGE_INVENTORY`** this pass, at the client's explicit request ("separate the manager product and inventory, a separate checkbox for each"). The variant-update endpoint (`PATCH /products/:id/variants/:variantId`) legitimately serves both capabilities (editing price/SKU/name is catalog work; editing stock/threshold is inventory work), so it uses the new `requireAnyPermission("MANAGE_PRODUCTS", "MANAGE_INVENTORY")` middleware, then the **controller narrows further per-field** — if the request touches any non-inventory field (`INVENTORY_ONLY_VARIANT_FIELDS = ["stock", "lowStockThreshold"]`) and the caller lacks `MANAGE_PRODUCTS`, it's rejected even though the route-level check passed.
- **`MANAGE_CRM` is new** — gates the whole Sales-Manager/CRM module (§7). Deliberately **not** in `DEFAULT_MANAGER_PERMISSIONS` — a brand-new manager doesn't get customer-contact/email-sending power automatically; Admin has to opt them in explicitly, same reasoning as why it's a permission at all rather than a new `Role`.
- **Stock movement audit trail (NEW, `StockMovement` model):** every stock change — manual edit, CSV import, new-variant creation, order placed, order cancelled — is recorded with who changed it (null = customer action), when, previous→new value, delta, and reason. Visible via `GET /products/inventory/history` and the `StockHistory` component on the Admin Inventory page (`/admin/inventory`).
- **Per-variant low-stock threshold (NEW):** `ProductVariant.lowStockThreshold` (nullable Int, admin-editable from the Inventory page's new "Low stock at" column). Falls back to `DEFAULT_LOW_STOCK_THRESHOLD = 10` when unset. The reports dashboard's `lowStockCount` uses a raw `$queryRaw` (COALESCE comparison — Prisma's typed `where` can't express "column < COALESCE(other_column, constant)").
- **⚠️ Known gap, not yet closed:** when `MANAGE_PRODUCTS` was split, existing managers who already had the old combined permission did **not** automatically gain `MANAGE_INVENTORY` — only manually fixed on the one test manager account. If there are other real manager accounts, check their permissions after this split.

---

## 7. CRM System — "Sales Manager" module (NEW this pass)

Built from an explicit scoping conversation — the client asked for "Zoho CRM"-inspired features; scope was narrowed via `AskUserQuestion` to what runs on real data with existing infra, deferring homepage-personalization (needs a real homepage, which doesn't exist yet — `/` still redirects to `/products`) and true ML-based prediction (this uses rule-based segmentation, explicitly documented as such, not "AI").

**Access:** gated by the `MANAGE_CRM` permission (Manager) or `authorize(Role.ADMIN)` for the monitoring-only endpoint. Two frontend pages share the same core components: `/manager/crm` (workspace) and `/admin/crm` (same workspace + `RecentReviewsPanel` + `CrmActivityLog` on top — Admin can't visit `/manager/*` due to the exact-role middleware, so this is a real second page, not a redirect).

**1. Customer Intelligence Hub**
- `listCustomers()` / `getCustomerProfile()` in `crm.service.ts` compute, per customer, `totalOrders`/`totalSpend`/`avgOrderValue`/`lastOrderAt` from real order history (only `CONFIRMED`/`PROCESSING`/`SHIPPED`/`DELIVERED` count — same definition reports.service.ts uses), then classify into a segment via `classifySegment()` — **rule-based, priority-ordered, not ML:**
  1. `NO_ORDERS` if zero orders
  2. `VIP` if lifetime spend ≥ `VIP_MIN_LIFETIME_SPEND` (₹50,000)
  3. `AT_RISK` if last order was more than `AT_RISK_DAYS_SINCE_LAST_ORDER` (60) days ago
  4. `NEW` if exactly one order
  5. `REGULAR` otherwise
- Customer list shows phone next to email (added when the client asked, mid-build). Expandable rows show real order history AND submitted reviews (see §8).
- `getAllCustomerStats()` uses a raw `$queryRaw` (safe — Prisma tagged-template parameterization, not string concat) joining users/orders; segmentation classification itself happens in JS against that result, deliberately kept as **one function** rather than duplicated in SQL and JS (avoids the exact drift bug class already hit once in this codebase — see bug list).

**2. Abandoned Cart Recovery**
- A cart with items and `updatedAt` older than `ABANDONED_CART_HOURS` (24) counts as abandoned. Sales Manager sees the list with a "Send Reminder" button (real email via existing Resend setup, template shows actual cart contents).
- Cooldown: won't resend within `CART_REMINDER_COOLDOWN_HOURS` (24) of the last reminder — enforced server-side via `Cart.reminderSentAt`.
- **Side effect worth knowing:** sending a reminder updates `Cart.reminderSentAt`, and Prisma's `@updatedAt` auto-bumps `Cart.updatedAt` on that same write — so a just-reminded cart drops out of the "abandoned" list until 24h pass again, even though nothing about the cart's actual contents changed. Confirmed live during testing; not a bug, just a mechanism worth remembering if the abandoned-cart count looks lower than expected right after sending reminders.

**3. Post-Purchase Automation**
- `listPendingReviewRequests()`: `DELIVERED` orders where `deliveredAt` is more than `REVIEW_REQUEST_DELAY_DAYS` (7) days ago and `reviewRequestSentAt` is still null. "Send Request" emails the customer (links to `/thank-you/:orderId` — see §8) and stamps `reviewRequestSentAt`.
- "Frequently Bought Together" cross-sell: `getCrossSellProducts(productId, limit)` — a raw SQL self-join on `order_items` counting real co-purchase frequency (not a static rule), returns full `Product`-shaped objects (reuses `products.service.ts`'s now-exported `PRODUCT_INCLUDE`) so the existing `ProductCard` component renders it unmodified. **Public endpoint** (`GET /crm/cross-sell/:productId`, no auth) — wired into the storefront product detail page, not just the CRM back-office.

**4. Admin Monitoring**
- `CrmActivityLog` (§4/§6) — every `CART_REMINDER_SENT`/`REVIEW_REQUEST_SENT` action, who did it, to which customer, when. Admin-only (`GET /crm/activity-log`).
- `RecentReviewsPanel` — site-wide review feed, Admin-only, separate from the per-customer reviews shown in the shared `CustomerList` component.
- `getOverview()` — KPI cards: segment counts, abandoned-cart count+value, pending-review-request count, reminders/review-requests sent this week.

---

## 8. Reviews & Post-Purchase Feedback (NEW this pass — did not exist before)

- **`Review` model** (§4) — one per order, 1-5 star rating + optional comment (max 1000 chars), not gated on `DELIVERED` status (the immediate post-checkout Thank You page fires regardless of delivery — it's really "how was the buying experience", while the delayed 7-day email leans toward "how was the product/delivery" — same underlying submission mechanism serves both).
- **`POST /reviews`** (authenticated) — validates the order belongs to the caller and isn't `CANCELLED`, one review per order (`orderId @unique`).
- **`GET /reviews/order/:orderId`** — used by `ReviewForm` to show "already reviewed" state instead of the form.
- **`GET /reviews`** (Admin-only) — feeds `RecentReviewsPanel`.
- **Thank You page (`/thank-you/[orderId]`, NEW):** replaces the old `/orders/:id?new=1` redirect-with-banner pattern after checkout — checkout's `router.push` was changed from `/orders/${id}?new=1` to `/thank-you/${id}` in both the online-payment and pay-later branches. Shows order summary + `ReviewForm`. The `?new=1` banner logic on the order-detail page itself was left in place (harmless, still useful if someone navigates back there), but the primary post-purchase experience is now this dedicated page.
- The delayed review-request email's link was updated from a `/contact` placeholder (last pass's honest stopgap, since no review system existed yet) to `/thank-you/${orderId}` — works anytime, not just immediately post-purchase.

---

## 9. Security Hardening (NEW this pass — real audit, not a checklist pass)

Prompted by an explicit client request ("no SQL injection, only words no SQL commands, 10-digit phone, proper email, other necessary precautions"). Audited first, fixed what was actually found:

- **SQL injection: confirmed already safe.** All three raw-SQL call sites (`crm.service.ts` ×2, `reports.service.ts` ×1) use Prisma's parameterized tagged-template `$queryRaw`, never `$queryRawUnsafe`/string concatenation. No fix needed, verified via grep across the whole backend.
- **Real vulnerability found and fixed — HTML injection in emails.** Contact-form and bulk-quote-request submissions were interpolated raw into HTML emails sent to staff (e.g. a malicious `<img src=x onerror=...>` in a message field would render as live HTML in an inbox). Added `escapeHtml()` (`backend/src/utils/escapeHtml.ts`) and applied it to every user/catalog-sourced field across all 9 email templates. Verified directly by calling the template function with a malicious payload and confirming the output is escaped (couldn't inspect a real inbox, so verified the actual HTML string instead).
- **Input validation centralized and tightened** (`shared/validation/patterns.ts`, mirrored in frontend `lib/validation.ts`):
  - Phone: exactly 10 digits (`/^[0-9]{10}$/`), applied everywhere (register, profile update, addresses, order shipping, contact form, quote requests) — previously `min(7)` loose, and one field (contact form phone) had **no validation at all**.
  - Person names: Unicode-aware letters/spaces/hyphens/apostrophes only (`/^[\p{L}\p{M}][\p{L}\p{M}\s.'-]{0,99}$/u` — supports names in any script, not just ASCII, while rejecting digits and SQL/script-syntax characters).
  - Email: standardized on `z.email()` with a 254-char RFC cap.
  - Postal codes: 6-digit India PIN pattern.
  - Free-text fields (messages/notes/subject/comment): every one now has an explicit max length — several previously had none.
  - Product/category names (admin-typed, trusted-staff surface) got max-length caps only, not character-class restriction — they legitimately need numbers/parens/ampersands.
- **Password complexity:** now requires at least one letter and one number, applied to **register and reset-password only, not login** — deliberately, so no existing account (set before this rule) gets locked out.
- **Rate limiting (NEW dependency: `express-rate-limit`)** — none existed before. Each auth-sensitive endpoint (`/register`, `/login`, `/verify-email`, `/resend-otp`, `/google`, `/forgot-password`, `/reset-password`) gets its **own independent limiter instance** via a `createAuthRateLimit(limit, windowMinutes)` factory — **not** applied to `/refresh`, `/logout`, `/me` (those fire on every normal page load). A global 300-req/15min limiter covers everything else.
- **Helmet (NEW dependency)** — security headers added. **Gotcha caught before shipping:** helmet's default `Cross-Origin-Resource-Policy: same-origin` silently blocks every cross-origin fetch from the frontend (different port) even with valid CORS headers present — a well-documented conflict between the two headers. Fixed by explicitly setting `crossOriginResourcePolicy: { policy: "cross-origin" }`.
- **SVG upload vector closed** — `imageUpload` multer filter previously accepted any `image/*` mimetype, including `image/svg+xml` (SVGs can embed executable `<script>` tags). Narrowed to an explicit JPEG/PNG/WEBP/GIF allowlist.
- **Request body size caps** — explicit 1MB limits added to `express.json()`/`express.urlencoded()` (previously relying on Express's implicit 100KB default, undocumented).
- **Already correct, no changes needed:** cookies (`httpOnly`, `secure` in prod, `sameSite: lax`), CORS origin restriction (not wildcard), error responses (no stack traces leaked — `errorHandler.ts` logs server-side only, returns generic messages to the client).
- **Env var hygiene (NEW this pass, separate request but related):** frontend's `NEXT_PUBLIC_API_URL` fallback was independently redefined in 3 files instead of one shared source (`lib/api.ts`, `orders.api.ts`, `products.api.ts`) — consolidated to one exported `API_BASE_URL` in `lib/api.ts`. Created `backend/.env.example` and `frontend/.env.example` documenting every var actually read by the code (cross-checked against `config/env.ts` and `process.env` usages, not just copied from the real `.env` files). Noted but not touched: `NEXT_PUBLIC_RAZORPAY_KEY_ID` sits unused in `frontend/.env.local` (the key is correctly sourced from the backend's create-order response instead); `backend/.env` has legacy duplicate keys (`ACCESS_TOKEN_EXPIRES_IN`/`REFRESH_TOKEN_EXPIRES_IN` alongside the actually-used `JWT_ACCESS_EXPIRES_IN`/`JWT_REFRESH_EXPIRES_IN`) — didn't edit the real secrets file without being asked.

All of the above verified live: SQL-injection-shaped names rejected with clear messages, malformed phone/email rejected, rate limiting confirmed to trip at the right count without cross-contaminating routes (see bug list), helmet headers present on real responses, legitimate registration (including real-world name edge cases like `O'Brien-Test`) still succeeds end-to-end through the actual browser.

---

## 10. Branding / Header Redesign (NEW this pass)

- Client provided a marketing banner image (`auth-banner.png`, already in `public/images/backgrounds/`) containing the full "dolphin" logo lockup (mark + wordmark), a "Trust Meets Innovation" headline, and a construction-crane blueprint illustration, all flattened into one image with no layers.
- Extracted programmatically (Python/Pillow, via scratch scripts, not committed): the circular mark alone (chroma-keyed to transparency) → `public/images/logos/dolphin-mark.png`; the crane/building line art alone (cropped clear of all text, keyed by "blueness" to isolate the ink color from the plaster-texture background) → `public/images/backgrounds/construction-blueprint.png`.
- `components/ui/brand-logo.tsx` — single reusable `<BrandLogo>` component (mark + optional wordmark + optional divider + optional tagline), used consistently across header, footer, all 5 auth cards (previously had zero branding on mobile, since the desktop brand panel is `lg:`-only), and the Admin/Manager dashboard headers.
- `StorefrontHeader` redesign: taller, tagline ("Where Future Meets Innovation") next to the wordmark on `sm:`+, the construction-blueprint watermark fading in via a bottom-edge CSS mask on `xl:`+ only, soft box-shadow replacing the hard `border-b`.
- **Bug introduced then caught and fixed same session:** `overflow-hidden` was initially applied to the whole `<header>` to contain the blueprint watermark — this also clipped the cart mini-panel dropdown, which intentionally renders below the header's own bottom edge (`top-full`), making ~95% of it invisible/unclickable. Fixed by scoping `overflow-hidden` to just the watermark's own wrapper div. Root-caused via `getBoundingClientRect()` + `elementFromPoint()` diffing, not guesswork.
- PDF invoices now also show the brand mark next to the company name (`backend/assets/dolphin-mark.png`, a separately downscaled 128px copy — `tsc` doesn't copy `public/` into `dist/`, so the frontend's copy isn't reachable from the compiled backend).

---

## 11. Bugs Found & Fixed This Pass (numbering continues from v3's list of 13)

14. **Cart mini-panel clipped by header `overflow-hidden`** — see §10. Root-caused precisely (not assumed) via direct DOM geometry inspection before fixing.
15. **`users.validation.ts`'s permission list going stale** — a hardcoded `z.enum([...])` list of 4 permissions never got the new `MANAGE_INVENTORY` added when it was introduced elsewhere, so granting it via the Staff page 400'd. Fixed by deriving `permissionSchema` from `ALL_PERMISSIONS` instead of a separate hardcoded list — **this exact class of bug is why `shared/validation/patterns.ts` was later built as one central source for input rules rather than repeating regexes per module.**
16. **React Fragment used as a keyed list item without `key` on the Fragment itself** — `CustomerList.tsx`'s expandable-row pattern put `key={c.id}` on the first `<tr>` inside a shorthand `<>` fragment instead of on the fragment; shorthand fragments can't carry props. Fixed with `Fragment` from `react` + `key` on the Fragment.
17. **`react-hooks/set-state-in-effect` tripped again on new code** (2 instances this pass: `CustomerList`'s debounced search, `AccountCompletionGate`'s auto-open effect) — same established fix pattern as v3's bug #13 (move the setState into the async callback, or better, derive the value directly from existing state instead of a separate effect-driven boolean — did the latter for `AccountCompletionGate`, eliminating the effect entirely).
18. **React Compiler warning on `react-hook-form`'s `watch()`** — not a bug exactly, but: `RegisterForm`'s Terms checkbox originally used RHF's `watch()`/`setValue()` (needed since the `Checkbox` primitive isn't a native input `register()` can spread onto), which disables React Compiler memoization for the whole component. Fixed by moving the checkbox to plain local `useState`, matching the established pattern already used in `AddressForm.tsx` for its own checkboxes — checkboxes in this codebase now consistently live outside the RHF-managed schema.
19. **`z.literal(true)` as a React Hook Form field type** — can't hold `false` as a form default (the state a checkbox starts in). Backend schemas correctly use `z.literal(true)` (a request either has `acceptedTerms: true` or fails), but frontend RHF-bound schemas need `z.boolean().refine(v => v === true, ...)` instead, precisely because form state needs an unchecked/`false` starting value.
20. **`express-rate-limit` shared-instance bug, caught via my own testing before it shipped** — first implementation created ONE `rateLimit(...)` middleware instance and reused it across `/register`, `/login`, `/forgot-password`, etc. Since one instance = one internal counter, attempts on one route silently consumed another route's budget on the same IP (confirmed: 5 register attempts + 10 login attempts tripped the limit at the 11th combined request, not the 16th). Fixed with a factory function (`createAuthRateLimit`) so each route gets its own independent limiter — a real false-positive risk on shared/NAT'd IPs (offices, campus WiFi) that was caught by testing the actual behavior, not just checking it typechecked.
21. **Helmet's default CORP silently breaks cross-origin APIs** — see §9. Caught before shipping by checking browser-level network behavior, not just server logs.
22. **`JSON.stringify(element.getBoundingClientRect())` returns `{}`** — a DOMRect's properties are inherited accessors, not own-enumerable, so naively stringifying one for debugging returns an empty object. Not a codebase bug, but a real gotcha hit while diagnosing bug #14 — the fix is to destructure the specific fields you need before serializing.
23. **`dotenv@17.4.2` prints unrelated third-party promotional text ("tips") to console on every `.config()` call** — discovered incidentally while running a cleanup script, not a vulnerability or compromise (verified by reading the actual installed package source — it's dotenv's own documented, if controversial, built-in feature). Runs on every real backend startup too (`config/env.ts` calls `dotenv.config()`), not just in scratch scripts. Not fixed (out of scope, no code injected it) — flagged to the user as a "worth knowing" item; can be silenced via `dotenv.config({ quiet: true })` or `DOTENV_CONFIG_QUIET` if it becomes annoying.

---

## 12. Design Decisions Made This Pass

- **"Sales Manager" = a new `Permission` (`MANAGE_CRM`), not a new `Role`.** Matches the existing per-manager granular-permission system the client already asked for, and avoids the bigger architectural footprint (new role enum value, new middleware branches) a whole new Role would need.
- **CRM segmentation is rule-based and says so, not "AI"/ML.** Thresholds are named constants (`crm.constants.ts`), explicitly documented as heuristics — being honest about this in both code comments and to the user matters given the client's request was explicitly inspired by Zoho CRM's "Zia" AI features, which this does not attempt to replicate.
- **CRM feature scope was explicitly narrowed via `AskUserQuestion`**, not silently — the client's "give me every Zoho feature" ask would have been weeks of work; scoped down to Customer Intelligence + Abandoned Cart Recovery + Post-Purchase Automation (all buildable on real data with existing infra), explicitly deferring homepage personalization (blocked on the still-nonexistent real homepage) and true ML prediction.
- **Email automation is manual "Send Now", not scheduled** — explicit user choice over adding a new cron/scheduler dependency for this first pass.
- **Reviews aren't gated on `DELIVERED` status** — the Thank You page fires immediately post-checkout, before delivery, so requiring `DELIVERED` would make the primary intended entry point never work.
- **Password complexity applies to register/reset only, not login** — an existing password set before the rule existed must keep working; only newly-set passwords are held to the new standard.
- **`postalCode`/`phone` character-class restrictions apply broadly (customer-facing forms), but product/category name fields only got length caps** — staff-typed catalog data legitimately needs symbols/numbers that a person's name never would.

---

## 13. Known Test/Demo Accounts (in the dev database right now)

| Email | Role | Password | Notes |
|---|---|---|---|
| `curltester@example.com` | ADMIN | `NewPassword456` | Left in DB deliberately for ongoing testing. `phone`/`termsAcceptedAt`/`avatarUrl` are back to `null` — used heavily for this pass's live verification (avatar upload, terms flow, reviews) and restored after each pass |
| `managertester@example.com` | MANAGER | *(not known to Claude — never reset it)* | permissions currently `["MANAGE_INVENTORY", "MANAGE_ORDERS"]` — used for RBAC-boundary testing, deliberately does NOT have all permissions |

All other test accounts/orders/reviews/CRM-activity-log rows created during this pass's verification were deleted or reverted immediately after use, including one real Cloudinary asset (avatar upload test) explicitly deleted via the Cloudinary API, not just DB-orphaned. One test **did** send a real email to a real address (`yashrs1777@gmail.com`, an existing seeded "Real Test" customer account) during review-request testing — flagged to the user at the time. The user also actively tests the live site themselves — expect real (non-Claude) data in the DB.

---

## 14. Coding Standards & Conventions (additions since v3)

- **Centralize validation rules, don't repeat regexes per module.** `shared/validation/patterns.ts` (backend) / `lib/validation.ts` (frontend) exist specifically because a hardcoded-per-module pattern already caused a real bug once (bug #15) and would have caused more during this pass's validation-tightening work if repeated six more times.
- **Checkboxes bound to a non-native primitive (`@base-ui/react`'s `Checkbox`) stay outside react-hook-form's schema**, as plain `useState` — established by `AddressForm.tsx` originally, reconfirmed and extended to `RegisterForm.tsx`/`CompleteAccountModal.tsx` this pass after hitting the React Compiler `watch()` warning (bug #18).
- **Rate limiters need one instance per route, not one shared instance across routes** — see bug #20. If adding a new rate-limited endpoint, always call the `createAuthRateLimit()` factory fresh for it.
- **Escape user input before it goes into an HTML string** (emails, in this codebase — React's own JSX text-node escaping already covers on-page rendering). Any new email template that interpolates a customer/public-form-submitted field must run it through `escapeHtml()` first.
- **Snapshot pattern, soft delete, Decimal money math, layered backend, minimal comments, no test suite, `tsc --noEmit` + `eslint` after every change, verify live not just typecheck** — all unchanged from v3, still followed.

---

## 15. Operational Notes for This Environment (additions since v3)

- **The user runs both dev servers themselves — still true, still don't start competing ones.** `tsx watch` on the backend auto-restarts on file save and re-reads `.env`.
- **Prisma EPERM on Windows is still usually harmless** — reconfirmed twice more this pass (crm_module and profile_photo_terms_reviews migrations), verified via a throwaway query each time rather than assuming a restart was needed.
- **The Browser pane cannot composite frames / take screenshots reliably in this environment** — `computer{action:"screenshot"}` times out ("Browser pane is not displayed"). All visual verification this pass was done via DOM inspection (`read_page`, `javascript_tool` querying computed styles/geometry/`getBoundingClientRect`), not screenshots. Budget for this — it's slower but has proven reliable, and caught real bugs (e.g. #14, #20) that a screenshot alone wouldn't have.
- **`next.config.ts` changes require a dev-server restart to take effect** — the `lh3.googleusercontent.com` remote-pattern addition (for Google avatars) was made but **not verified live**, since restarting the frontend dev server is off-limits per the standing "don't touch the user's dev servers" rule. Flag this to the user / verify next session if Google-avatar rendering is in scope.
- **Lazy-loaded images (`next/image` without `priority`) don't fire their `IntersectionObserver` in this non-compositing browser pane**, making a correctly-working image look "broken" (`naturalWidth: 0`) during DOM-based verification. Confirmed harmless multiple times by force-fetching the resolved `src` directly or forcing `loading="eager"` — don't mistake this for a real bug before checking.
- **`dotenv@17.4.2`'s console "tips" output is normal, not a compromise indicator** — see bug #23. Don't be alarmed by unrelated-looking promotional strings in backend startup logs.

---

## 16. Chronological Build Summary (continuing from v3 §14, which ended at item 14)

15. **Stock audit trail + granular per-manager permissions + finished Manager dashboard** — `StockMovement` model + all 5 mutation paths wired to it; `MANAGE_PRODUCTS` split into `MANAGE_PRODUCTS`/`MANAGE_INVENTORY`; per-manager permission checkboxes on the Staff page.
16. **Per-variant admin-settable low-stock threshold** — replaces the old single hardcoded `10` for all products.
17. **Header/branding redesign** — Dolphin logo extraction, `BrandLogo` component, taller header with tagline + construction-blueprint watermark, applied across header/footer/auth cards/dashboards/PDF invoices.
18. **Cart mini-panel bug fix** — `overflow-hidden` clipping (introduced by #17, fixed same pass).
19. **Mandatory 10-digit phone + Terms/Privacy consent** — registration form, `CompleteAccountModal` for the Google-signin/legacy-account gap, `AccountCompletionGate` banner.
20. **Profile page + avatar upload** — `/profile`, Cloudinary photo upload, `LocationSummaryCard`.
21. **Full CRM module ("Sales Manager")** — `MANAGE_CRM` permission, Customer Intelligence Hub, Abandoned Cart Recovery, Post-Purchase Automation, Admin Monitoring, cross-sell.
22. **Reviews & Thank You page** — `Review` model (didn't exist before), post-checkout feedback flow, CRM display integration.
23. **Security hardening** — SQL-injection audit (clean), HTML-injection-in-email fix (real vuln, fixed), centralized input validation, rate limiting, helmet, SVG-upload block, password complexity.
24. **Env var consolidation** — `API_BASE_URL` deduplication, `.env.example` files for both apps.

---

## 17. Pending / Future Work (updated — items resolved this pass removed, new ones added)

**Resolved since v3** (no longer pending): stock movement audit log (done, §6), admin-configurable low-stock threshold (done, per-variant, §6).

**Still pending:**
1. **Enable UPI in the Razorpay Dashboard** — client-side account toggle, not fixable in code.
2. **Real Razorpay webhook setup** — needs a public deployment URL; `RAZORPAY_WEBHOOK_SECRET` still a placeholder.
3. **GST-compliant tax invoice** — needs the client's real GSTIN/HSN/tax-rate data.
4. **Resend domain verification** — needs the client to register a business domain first.
5. **Google OAuth consent screen → Production.**
6. **Fill in real business details on Legal + Contact pages** — still bracketed placeholders.
7. **`CONTACT_EMAIL`** still the developer's own address as a functional placeholder.
8. **Map-based delivery-location picker** — still explicitly deferred, see `feature-map-location-picker` memory.
9. **Real product catalog data** — still a mix of real (client-added) and placeholder data.
10. **Full item-quantity order editing** — still deliberately out of scope (shipping/notes only).
11. **Full product-catalog CSV import** (create, not just update-existing-SKU) — still not built.
12. **Real homepage build-out** — `/` still redirects straight to `/products`; this is now also a hard blocker on CRM's homepage-personalization feature (§7/§12), not just a standalone gap.
13. **Next.js 16 `middleware.ts` → `proxy.ts` migration** — still minor/non-urgent.
14. **`getValues` unused-var lint warning** in `LoginForm.tsx` — still harmless, still not fixed.
15. **Verify `next.config.ts`'s new Google-avatar remote pattern live** — added but not restart-verified this pass (see §15).
16. **Audit any manager accounts beyond the one test account for the `MANAGE_PRODUCTS`/`MANAGE_INVENTORY` split** — see §6's known gap.
17. **`.env.example` files may not be tracked by git as-is** — `frontend/.gitignore` has a blanket `.env*` rule with no `.env.example` exception (unlike the root `.gitignore`, which does exempt it). Not fixed since it wasn't asked for — flag if the example files need to actually be committed.
18. **`backend/.env` has unused legacy duplicate keys** (`ACCESS_TOKEN_EXPIRES_IN`/`REFRESH_TOKEN_EXPIRES_IN` alongside the real `JWT_ACCESS_EXPIRES_IN`/`JWT_REFRESH_EXPIRES_IN`) — noted, not cleaned up (didn't want to edit the live secrets file without being asked).
19. **No test suite** — still true, still not requested.
