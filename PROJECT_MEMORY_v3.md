# JBM Buildcare Products — Project Memory (v3)

**Snapshot date:** 2026-08-08
**Purpose:** Full context dump for continuing this project in a fresh session. Supersedes `PROJECT_MEMORY_v2.md` (kept for history — read v2 only if you need to see what changed between snapshots; this file is self-contained and more current).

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
- **Payments:** Razorpay (Orders API + Checkout widget + webhooks), official `razorpay` Node SDK on the backend, no npm package on the frontend (widget script loaded externally).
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
  orders/        orders.routes/controller/service/validation — includes updateOrderShipping (staff edit)
  payments/      payments.routes/controller/service — Razorpay order creation, client-side verification,
                 webhook handler, and manual refund marking (markRefunded)
  reports/       reports.routes/controller/service — Admin-only (VIEW_REPORTS): summary, top-products, frequent-buyers
  contact/       contact.routes/controller/service — public POST, emails the business inbox
  quotes/        quotes.routes/controller/service — bulk-order/quote-request flow (customer create+list-own, staff list-all+update-status)
shared/
  errors/AppError.ts           AppError(message, statusCode, code) — code is machine-readable for frontend branching
  email/resend.client.ts       sendEmail({to, subject, html, replyTo?}) wrapper; dev-mode failures are logged not thrown
  email/templates.ts           verificationCodeEmail, passwordResetEmail, staffInviteEmail, contactFormEmail,
                                quoteRequestEmail, refundConfirmedEmail (shared HTML wrapper)
  cloudinary/cloudinary.client.ts   uploadImage(buffer, folder), deleteImage(publicId)
  permissions.ts                Permission type + ROLE_PERMISSIONS map + can(role, permission)
  pdf/invoice.ts                 buildInvoicePdf(order) -> PDFKit.PDFDocument
types/express.d.ts             Augments Express Request with `user?: {id, role}` and `rawBody?: Buffer` (raw body needed for webhook HMAC verification)
utils/
  otp.ts             generateOtp, hashOtp, verifyOtp (sha256-based)
  crypto.ts          sha256Hex, secureCompareHex, generateRandomToken — secureCompareHex reused for both Razorpay client-verification and webhook signature checks
  slug.ts            slugify, generateUniqueSlug (retry-on-collision, reused everywhere incl. order numbers)
  cookies.ts         setAuthCookies, clearAuthCookies (httpOnly, SameSite=Lax, secure in prod)
  csv.ts             toCsv, parseCsv
app.ts / server.ts    app.ts's global express.json() has a `verify` callback that stashes the raw request buffer onto req.rawBody, used only by the payments webhook handler
```
Note: `modules/auth/{controllers,middleware,repositories,routes,services,types,validators}/` subdirectories exist but are **empty, unused scaffolding** left from before this build — the real files are flat inside `modules/auth/`. Don't be confused by them.

### Frontend (`frontend/`)
```
app/
  (auth)/            route group: layout.tsx (GoogleOAuthProvider) + login, register, verify-email,
                      forgot-password, reset-password pages
  (shop)/            route group: layout.tsx (StorefrontHeader + StorefrontFooter) + homepage, products,
                      products/[slug], cart, checkout, orders, orders/[id], addresses, contact, terms,
                      privacy, refund-policy
                      — product detail, cart, checkout, order detail, and addresses pages all have a
                      "← Back to X" link via components/ui/back-button.tsx
                      — orders/page.tsx now also shows a "Bulk Quote Requests" section below the order list
  admin/             page.tsx (real dashboard: summary cards + reports, not a placeholder) + products,
                      categories, inventory, staff, orders, quotes — every sub-page has a "← Back to Dashboard" link
  manager/           page.tsx (quick-link dashboard) + products, inventory, orders, quotes
                      (no categories or staff pages — Manager doesn't get those; Manager and Admin are
                      exact-role areas, NOT hierarchical — an ADMIN session is redirected to /login if it
                      tries to open /manager/*, and vice versa)
  layout.tsx         Root layout: AuthProvider > CartProvider, favicon metadata
  middleware.ts       Protects /admin/* and /manager/* by calling backend GET /auth/me with
                      forwarded cookies (NOT local JWT verification — avoids duplicating the JWT secret)
                      NOTE: Next.js 16 is deprecating middleware.ts in favor of proxy.ts — not yet migrated, flagged as minor/non-urgent
features/
  auth/       components, context/AuthContext.tsx, schemas, types, constants
  products/   components (ProductCard [now shows an "Out of Stock" badge overlay], VariantSelector,
              ProductManager, ProductForm, VariantManager [new-variant stock field now shows a real
              placeholder instead of a literal "0"], ImageManager, CategoryManager, InventoryManager,
              LowStockBadge), api, types, utils/format.ts
  cart/       context/CartContext.tsx, api, types
  addresses/  components/AddressForm.tsx (now supports edit mode via an `address` prop, and an optional
              `showDefaultOption` checkbox — used by both checkout's inline-new-address flow and the new
              standalone Addresses page), api, types
  orders/     components (OrderManager [staff: refund button, inline shipping/notes editor, quote-aware],
              OrderDetailView [customer: shows per-item availability badges — "Out of Stock" / "No Longer
              Available" / "Only N Left" — and a "Refunded" tag on payments]), api, types,
              utils/statusBadge.ts, utils/itemAvailability.ts (getItemAvailability — mirrors the backend
              buyAgain skip-reason logic so the badge and the button behave consistently)
  payments/   api/payments.api.ts (createRazorpayOrder, verifyPayment, refundPayment)
              utils/loadRazorpay.ts (loadRazorpayScript, openRazorpayCheckout — no npm package, loads
              checkout.js externally; also exports UPI_QR_FIRST_CONFIG, a Razorpay checkout `config` object
              that puts UPI's QR sub-flow first when UPI is enabled on the account)
              utils/payForOrder.ts (payForOrder({orderId, user, onSettled}) — shared helper wrapping
              createRazorpayOrder + openRazorpayCheckout + verifyPayment; used by checkout AND by every
              "Pay Now" button so there's one implementation of the payment flow, not several copies)
  reports/    components (SummaryCards, TopProductsReport [month/year toggle], FrequentBuyersReport), api
  contact/    api/contact.api.ts
  quotes/     components/QuoteManager.tsx (staff: list + detail + Pending/Contacted/Closed status update),
              api/quotes.api.ts, types, utils/statusBadge.ts
  staff/      components/StaffManager.tsx, api, types
  shop/       components/StorefrontHeader.tsx (nav now includes an "Addresses" link when logged in),
              components/StorefrontFooter.tsx (new — Contact Us / Terms / Privacy / Refund links)
components/ui/   button, card, checkbox, input, label, separator, textarea (base-ui/react wrappers)
                 back-button.tsx — <BackButton href label /> — "← Label" link, consistent style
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
             addresses, cart (1:1), orders, quoteRequests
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
enum PaymentMethod { ONLINE OFFLINE }
enum PaymentStatus { PENDING SUCCESS FAILED }

model Order {
  id, orderNumber (unique, format "JBM-YYYYMMDD-XXXX")
  userId -> User, status (default PENDING_PAYMENT), total (Decimal), notes
  shippingName/Phone/Line1/Line2/City/State/PostalCode/Country  — SNAPSHOT of address at order time,
                                                                    staff-editable via PATCH /orders/:id/shipping
                                                                    while status is not DELIVERED/CANCELLED
  addressId -> Address (SetNull, nullable — order survives address deletion)
  paymentMethod PaymentMethod (default OFFLINE)  — chosen at checkout; flipped to ONLINE if "Pay Now"
                                                    is used later on an order originally placed as Pay Later
  relations: items[], payments[]
}

model OrderItem {
  id, orderId -> Order (cascade), variantId -> ProductVariant (SetNull, nullable)
  productName, variantLabel, sku, unitPrice, quantity, lineTotal   — all SNAPSHOT fields
  — order responses now also include a live `variant: {id, stock, isActive}` (via ORDER_INCLUDE), separate
    from the snapshot fields, so the frontend can flag items that are no longer purchasable
}

model Payment {
  id, orderId -> Order (cascade)
  provider (default "razorpay"), providerOrderId (unique — Razorpay order_id), providerPaymentId (nullable, set on success)
  status PaymentStatus (default PENDING), amount (Decimal 10,2), failureReason, refundedAt (nullable)
  createdAt, updatedAt
  @@index([orderId])
}

enum QuoteStatus { PENDING CONTACTED CLOSED }

model QuoteRequest {
  id, userId -> User (cascade)
  contactName, contactPhone, contactEmail, companyName (nullable), notes (nullable)
  status QuoteStatus (default PENDING)
  relations: items[]
  createdAt, updatedAt
  @@index([userId]) @@index([status])
}

model QuoteRequestItem {
  id, quoteRequestId -> QuoteRequest (cascade)
  productName, variantLabel, sku, quantity   — plain text snapshot, no live variant FK (a quote never
                                                touches stock/price, so there's nothing live to link to)
  @@index([quoteRequestId])
}
```

**Snapshot pattern** used deliberately: `OrderItem`/`QuoteRequestItem` copy product name/price/sku/variant label at creation time so later product edits or deletions never rewrite historical records. Same reasoning for the shipping-address fields on `Order` (copied from `Address`, not a live join) — though those fields *are* now staff-editable in place (see §7).

**Payment attempts are additive, not overwritten:** every `createRazorpayOrder` call — whether at checkout or from a later "Pay Now" click on an existing `PENDING_PAYMENT` order — creates a fresh `Payment` row. `ORDER_INCLUDE` in `orders.service.ts` includes `payments: {orderBy: {createdAt: "asc"}}` so both customer and staff views show the full attempt history.

Migrations applied so far (chronological): `init_auth`, `auth_models`, `otp_email_verification`, `product_catalog`, `orders_cart_addresses`, `payments`, `add_quote_requests`.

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
GET `/` · POST `/` (invite, no password) · PATCH `/:id` (role/isActive; blocks self-modification)

### `/products` (public GET, staff mutations via `requirePermission(MANAGE_PRODUCTS)`)
| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/` | optional | Public sees only ACTIVE + active-category; staff sees all |
| GET | `/inventory` | staff | Flat variant list, sorted stock ascending — registered before `/:slug` |
| GET | `/inventory/export` | staff | CSV download |
| POST | `/inventory/import` | staff | CSV upload by SKU |
| GET | `/:slug` | optional | Product detail |
| POST | `/` | staff | Create (with initial variants array) |
| PATCH \| DELETE | `/:id` | staff | Update / soft-delete |
| POST \| PATCH \| DELETE | `/:id/variants[/:variantId]` | staff | Blocks deleting the last variant |
| POST \| DELETE | `/:id/images[/:imageId]` | staff | multipart upload to Cloudinary |

### `/categories` (public GET, mutations Admin-only)
GET `/` · POST/PATCH/DELETE `/[:id]` (`authorize(ADMIN)`). DELETE blocked if the category still has products.

### `/addresses` (all routes `authenticate`, scoped to `req.user.id`)
GET `/` · POST `/` · PATCH `/:id` · DELETE `/:id`. Setting `isDefault:true` clears it on the user's other addresses.

### `/cart` (all routes `authenticate`, scoped to caller's own cart)
GET `/` · POST `/items` · PATCH `/items/:itemId` · DELETE `/items/:itemId`. Every mutation validates against live stock.

### `/orders` (all routes `authenticate`)
| Method | Path | Notes |
|---|---|---|
| GET | `/` | Customer sees own orders; staff (`MANAGE_ORDERS`) sees all. Query: `status`, `search`, `page`, `limit` |
| POST | `/` | Checkout — always creates `PENDING_PAYMENT` regardless of chosen payment method |
| GET | `/:id` | Owner or staff only |
| GET | `/:id/invoice` | Owner or staff — streams a PDF (pdfkit) |
| POST | `/:id/buy-again` | Owner only — re-adds items to cart at *current* price/stock, partial-success tolerant |
| PATCH | `/:id/cancel` | Owner only, only while `PENDING_PAYMENT`/`CONFIRMED`, restores stock |
| PATCH | `/:id/status` | Staff only — any non-finalized status; `CANCELLED` restores stock |
| PATCH | `/:id/shipping` | **New.** Staff only (`MANAGE_ORDERS`) — edits `shippingName/Phone/Line1/Line2/City/State/PostalCode/Country` and/or `notes`. Blocked once the order is `DELIVERED`/`CANCELLED` (`ORDER_FINALIZED`). Does **not** touch items/quantities/totals — see §11 for why that was deliberately out of scope |

### `/payments`
| Method | Path | Auth | Notes |
|---|---|---|
| POST | `/orders/:orderId` | authenticated, owner-only | Creates a Razorpay order for any `PENDING_PAYMENT` order (checkout or later "Pay Now") |
| POST | `/verify` | authenticated | Client-side HMAC verification callback, idempotent |
| POST | `/webhook` | none (signature-verified) | Authoritative confirmation path — `payment.captured` / `payment.failed` |
| PATCH | `/:paymentId/refund` | **New.** staff only (`MANAGE_ORDERS`) | Marks a `SUCCESS` payment's `refundedAt`. Blocked if not `SUCCESS` (`PAYMENT_NOT_REFUNDABLE`) or already refunded (`ALREADY_REFUNDED`). Sends a confirmation email to the customer and the order's own payment history then shows a "Refunded" tag on both the staff and customer views. **Does not call Razorpay's refund API** — the actual money movement still happens manually in the Razorpay dashboard; this just records that it was done |

### `/reports` (all routes `authenticate` + `requirePermission(VIEW_REPORTS)` — Admin only, Manager does not have this permission)
| Method | Path | Notes |
|---|---|---|
| GET | `/summary` | `{totalRevenue, totalOrders, pendingPaymentCount, lowStockCount}` — revenue/orders count only CONFIRMED+ statuses (excludes PENDING_PAYMENT/CANCELLED); `lowStockCount` excludes variants belonging to soft-deleted products (see bug #9 below) |
| GET | `/top-products` | Query: `period` (`month`\|`year`, default `month`), `year`, `month`, `limit` (default 10). Grouped by `productName` text (not variantId — rolls all sizes of a product together), summed quantity + revenue |
| GET | `/frequent-buyers` | Query: `limit` (default 10). Ranked by order count, includes total spent |

### `/contact`
POST `/` (public, no auth) — `{name, email, phone?, subject, message}`. Emails `config.email.contact` with `replyTo` set to the submitter's email so staff can reply directly.

### `/quotes` (all routes `authenticate`)
| Method | Path | Notes |
|---|---|---|
| POST | `/` | Any authenticated user — builds a `QuoteRequest` from their **current cart contents** (cart is NOT cleared), emails the business inbox. 400 `CART_EMPTY` if the cart has nothing in it |
| GET | `/` | Customer sees only their own requests; staff (`MANAGE_ORDERS`) sees all — same `isStaffRequest` scoping pattern as `/orders` |
| PATCH | `/:id` | Staff only (`MANAGE_ORDERS`) — `{status: "PENDING"\|"CONTACTED"\|"CLOSED"}` |

---

## 6. Auth System (detail)

- **Register:** email/password → 6-digit OTP (sha256-hashed at rest, 10 min expiry, max 5 attempts, 60s resend cooldown) emailed via Resend → verify → session issued.
- **Google Sign-In:** ID token verified server-side, account linking by `googleId` then lowercased email.
- **Sessions:** JWT access (15 min) + refresh (7 days), httpOnly `SameSite=Lax` cookies. Refresh rotates the token.
- **Forgot/reset password:** invalidates all sessions on reset.
- **Staff invite:** same `PasswordReset` mechanism, 7-day expiry, different email template.
- **Dev-mode convenience:** OTP codes / reset links / staff invite links also printed to the backend console when `NODE_ENV !== "production"` — since Resend's sandbox can only deliver to the account owner's own email until a domain is verified.

### RBAC / Permissions (`shared/permissions.ts`)
```ts
Permission = "MANAGE_PRODUCTS" | "MANAGE_ORDERS" | "MANAGE_USERS" | "VIEW_REPORTS"
ADMIN:   all four
MANAGER: MANAGE_PRODUCTS, MANAGE_ORDERS
USER:    none
```
`can(role, permission)` is the single source of truth. `VIEW_REPORTS` existed in this map since early in the build but was unused until the reports dashboard (§8) — Manager deliberately does not have it, so the reports dashboard is Admin-exclusive by design, not an oversight.

**Admin and Manager are exact-role areas, not hierarchical.** `/admin/*` requires role `ADMIN` exactly; `/manager/*` requires role `MANAGER` exactly. An Admin session hitting `/manager/quotes` gets redirected to `/login`, same as a logged-out visitor would. This was existing behavior confirmed (not changed) while verifying the new `/manager/quotes` page.

---

## 7. Payments System (detail)

- **Provider:** Razorpay, India-specific pricing (see conversation history for the live-verified cost breakdown — effectively ₹0/month at this store's scale, 70,000 free calls/month per SKU under the "Essentials" tier).
- **Design principle:** order creation never branches on payment method; only post-creation behavior differs (Pay Later vs. immediately opening the Razorpay widget).
- **"Pay Now" is retroactive** — works on any order still `PENDING_PAYMENT`, regardless of when or how it got there (see §11 for the decision reversal that led to this).
- **UPI is not yet enabled on the account** — confirmed live against the client's real Razorpay dashboard that UPI doesn't appear as a payment option at all (only Cards/Netbanking/Wallet/Pay Later show). This is an account-level toggle the client needs to flip in their Razorpay Dashboard (Settings → Payment Methods, or via "Create a custom payment configuration") — **not something fixable in code**. The code side is ready: `UPI_QR_FIRST_CONFIG` in `loadRazorpay.ts` is already wired into `payForOrder()`, so the moment UPI is enabled it should default to showing the QR code first (matching the Uber/Porter/Rapido-style flow the client separately asked about for delivery location — unrelated feature, same "India UX expectations" theme). Once GPay/PhonePe/etc. become visible, they'll appear automatically as UPI intent options — those aren't separate integrations, they ride the same UPI rail.
- **Manual refunds** — staff clicks "Mark as Refunded" in the order detail view (Admin or Manager) after processing the actual refund in the Razorpay dashboard. This sets `Payment.refundedAt`, sends the customer a confirmation email (`refundConfirmedEmail` template), and shows a "Refunded {date}" tag on both the staff and customer-facing order views. **The system never calls Razorpay's refund API itself** — money movement is always manual, this only records that it happened.
- **Webhook signature verification needs the raw request body** — handled via a `verify` callback on the global `express.json()` in `app.ts`.

### Verified (Razorpay test-mode, real API calls)
Order creation, HMAC verification (valid/tampered/idempotent), both webhook event types, ownership/status guards, Pay Later regression, live "Pay Now" clicks from both order list and detail pages, live "Mark as Refunded" with double-refund correctly blocked (`ALREADY_REFUNDED`), refund badge appearing on both staff and customer views.

---

## 8. Reports Dashboard (Admin only)

Replaces what was a placeholder "Full dashboard coming soon" admin homepage. Three pieces, all built this pass:

1. **Summary cards** — Total Revenue, Total Orders, Payment Pending count, Low Stock count.
2. **Best-Selling Products** — toggle between Month/Year, with month/year dropdowns (last 5 years). Grouped by product name (not variant), so all sizes of one product roll up together.
3. **Frequent Buyers** — top customers by order count, with total spend.

"Sales" for these reports = orders in `CONFIRMED`/`PROCESSING`/`SHIPPED`/`DELIVERED` status; `PENDING_PAYMENT` and `CANCELLED` are excluded since nothing was actually sold. Manager does not have `VIEW_REPORTS`, so `/manager` intentionally still shows only quick-link cards, no reports — this is by design, confirmed against the existing permission map, not a gap.

---

## 9. Bugs Found & Fixed During This Build

1. **Google account-linking case-sensitivity** — fixed by lowercasing before lookup/creation.
2. **Missing `.js` extensions on relative imports** — fixed across the backend (NodeNext requirement).
3. **Base-UI "uncontrolled FieldControl" warning** — fixed via value-keyed `key` props on `defaultValue` inputs.
4. **Express 5 stricter `req.params` typing** — explicit `as string` casts added throughout.
5. **Favicon opaque white background** — fixed via chroma-key transparency.
6. **Two nearly-identical project folders** — environment gotcha, not a code bug (see §1).
7. **Hacky payments route middleware** — refactored to parse route params directly in the controller before it shipped.
8. **Prisma Client regen on Windows — EPERM is usually harmless.** An EPERM on the query-engine DLL *rename* during `prisma generate` does not mean the client failed to regenerate — the `.d.ts`/`.js` files update successfully before that failing step, and the binary is byte-identical for an unchanged Prisma version. Verify with a throwaway query before assuming a stop/restart is needed. Confirmed again this pass for the `add_quote_requests` migration — no restart needed.
9. **Low-stock count mismatch, dashboard vs. Inventory page** — the reports `lowStockCount` query counted variants across *all* products, including ones soft-deleted months ago (`Product.deletedAt` set). The Inventory page already correctly filters those out. Fixed by adding the same `product: {deletedAt: null}` filter to the reports query. Found because the user noticed "7" on the dashboard vs. "3" on Inventory and asked directly — a good example of the user's manual QA catching something a typecheck never would.
10. **"Buy Again fails on Delivered orders" — investigated, not actually a bug.** Tested both via curl and a live browser click on a fresh Delivered order with healthy stock — worked correctly both times. The user's real experience was a specific item's stock having genuinely dropped to 0 since the order was placed, which `buyAgain` already handles correctly (skips that item, adds the rest) — the confusion was that the skip message was an easy-to-miss plain blue bar. Fixed the *actual* underlying UX gap rather than a nonexistent bug: added per-item "Out of Stock"/"No Longer Available"/"Only N Left" badges directly in the order's item list (`getItemAvailability` util, mirrors the backend's own skip-reason logic) so customers see availability *before* clicking Buy Again, and upgraded the post-click message to an orange warning style with an icon when anything was skipped.
11. **VariantManager new-row stock field showed literal "0" instead of a placeholder** — the field's default state was the string `"0"`, so it could never fall back to showing the grey "Stock" placeholder like the Value/SKU/Price fields next to it. Fixed by defaulting to `""` (an empty stock input still correctly evaluates to `0` via `Number("")` when submitted).
12. **Accidental address deletion during live-browser testing (self-corrected).** While testing the new My Addresses page's "Set Default" toggle via a sequence of scripted JS clicks without re-verifying DOM state between each step, a click intended to restore the user's original default address instead deleted it (a stale button reference after the list re-sorted). Caught immediately via a direct API check, recreated an identical address, and restored default status — zero visible impact since orders store their own shipping snapshot independently of the live `Address` row, but the address's internal ID did change. **Lesson recorded in persistent memory:** when driving multi-step UI flows through scripted/chained clicks, verify actual state after each step (e.g. a direct API check) rather than assuming a click landed on the intended element — especially before any action that could be destructive.
13. **`react-hooks/set-state-in-effect` lint errors (7 found, all fixed)** — a newer, fairly aggressive ESLint rule flagging synchronous `setState` calls inside `useEffect` bodies. Three were guard-clause patterns (`if (!user) { setX(false); return; }`) restructured to derive the loading state instead (`authLoading || (user && loading)`) rather than setting it in the early-return branch. One (`products` listing page) was fixed by moving `setLoading(true)` inside the debounce `setTimeout` callback instead of calling it synchronously in the effect — also an incidental UX improvement (no loading flicker on every keystroke). The rest (AuthContext, CartContext, ProductManager, TopProductsReport, the addresses page, the cart page's quote-form prefill) are the legitimate "fetch/sync on mount or dependency change" pattern and are suppressed with a one-line documented `eslint-disable-next-line` reason each — restructuring those further would add real complexity for no behavioral change. **This is now the established pattern in this codebase** — new effects that need to seed state from an async source (auth, a fetch) should follow the same treatment, not fight the rule with awkward derived-state tricks.

---

## 10. Design Decisions Made — Including One Reversal, One Explicit Scope Cut

- **Payments provider:** Razorpay.
- **Both payment paths at checkout** unchanged.
- **Refunds stay manual** (dashboard-side money movement; system only records that it happened — see §7).
- **⚠️ Reversed decision — retroactive payment:** originally decided against a "Pay Now" button on existing orders; reversed after the user saw real pending orders with no way to pay for them. Built with zero backend changes needed, since the endpoint was never actually restricted to "first attempt only." **Lesson:** early "we won't need X" planning decisions can reverse once the user sees the live product's real consequences — don't be surprised by it, and don't over-engineer such absences to be hard to walk back.
- **⚠️ Explicit scope cut — "Order editing after placement"** was requested broadly, but implemented as **shipping address + notes only**, not item quantities. Full item-quantity editing would require live stock re-validation and payment-total reconciliation (what happens to an already-paid Razorpay payment if the total changes?) — a meaningfully bigger and riskier feature than what "let staff fix a wrong address" actually needs. This was a judgment call made and stated at build time, not silently under-delivered — flag it to the user if they actually wanted full item editing, since that would be new scope, not a bug fix.
- **Bulk-order/quote-request flow** deliberately reuses the customer's existing cart contents rather than building a separate "add item to quote" mechanic — a B2B buyer browsing the catalog and adding desired quantities to cart is the natural path to "now get me a custom price for this." The cart is **not** cleared on quote submission (unlike checkout), since requesting a quote isn't a completed transaction and the customer might still want to buy at listed price too.
- **Quote visibility was initially staff-only, then corrected to customer-visible too** after the user pointed out they couldn't see their own bulk quote requests anywhere. Fixed by scoping `GET /quotes` the same way `GET /orders` already was (`isStaffRequest` pattern: staff sees all, customer sees only their own) and adding a "Bulk Quote Requests" section to the customer's `/orders` page. **Lesson:** when a feature has an obvious "the person who created this should be able to see it later" expectation, build that from the start rather than assuming staff-only visibility is enough — this was flagged as a known gap at build time but should have been closed immediately rather than waiting to be asked.

---

## 11. Known Test/Demo Accounts (in the dev database right now)

| Email | Role | Password | Notes |
|---|---|---|---|
| `curltester@example.com` | ADMIN | `NewPassword456` | Left in DB deliberately for ongoing testing |
| `managertester@example.com` | MANAGER | `NewPassword456` | Left in DB deliberately for ongoing testing |

All other test accounts/orders/payments/addresses created during verification passes were deleted or restored immediately after use — cleanup discipline followed throughout (see bug #12 above for the one place this required an active fix rather than a plain deletion). The user has also been actively testing the live site themselves throughout — expect to see real (non-Claude-created) test orders, quote requests, and addresses in the DB; don't assume everything found there was created by Claude.

**Seed data** (`backend/prisma/seed.ts`, idempotent): 3 categories + 3 placeholder products. The client has since started adding real products directly via the admin panel (e.g. HackPlast Guard, Tile Adhesive TYPE-1 through TYPE-4, Wall Texture Paint) alongside the original seed placeholders — the catalog is now a mix of real and placeholder data, not 100% either.

---

## 12. Coding Standards & Conventions

- **Layered backend:** `routes → controller → service → Prisma`, one module folder per domain.
- **`AppError(message, statusCode, code)`** — machine-readable `code` for frontend branching.
- **Snapshot anything historical** — order items, quote items, shipping addresses on orders.
- **Soft delete** for `Product`; must be excluded explicitly in any new query that touches `ProductVariant` (see bug #9 — easy to forget).
- **Money math** via `Prisma.Decimal` methods, never floats.
- **Reuse over duplication:** `generateUniqueSlug()`, `ROLE_PERMISSIONS`/`can()`, shared `ProductManager`/`OrderManager`, shared `payForOrder()`, shared `isStaffRequest` scoping pattern (now used by both `/orders` and `/quotes`).
- **Minimal comments** — only for non-obvious *why*.
- **No test suite exists.**
- **`tsc --noEmit` on both packages after every meaningful change** — zero tolerance for typecheck errors. **`eslint` run at least once per batch of changes too** — the `react-hooks/set-state-in-effect` rule in particular is easy to trip on new effects; check for it before calling new-feature work done, not just types.
- **Verification discipline:** every feature verified live (curl or real browser clicks), not just typechecked. Test data cleaned up or restored immediately after — including actively fixing a self-inflicted mistake (bug #12), not just noting it.

---

## 13. Operational Notes for This Environment

- **The user runs both dev servers themselves.** Claude does not start competing background dev servers.
- **Prisma EPERM on Windows is usually harmless** — verify with a throwaway query before assuming a stop/restart is needed (see bug #8).
- **New required env vars:** add placeholder values to `.env` before asking the user to restart. This pass added `CONTACT_EMAIL` (currently the developer's own address as a functional placeholder — Resend sandbox can only deliver to that exact address until a domain is verified; needs the client's real inbox before launch).
- **Rotating JWT secrets logs everyone out** — did this pass (see §14); the backend's `tsx watch` auto-restarts on any src file save, which re-reads `.env`, so a secret rotation can take effect from an unrelated code change, not just an explicit restart. Confirmed this happened mid-session (a `curl` login started failing until re-logging in) — don't be alarmed if a session drops after seemingly-unrelated file saves following a secret rotation.
- **Browser-pane click automation is occasionally unreliable** — prefer `read_page` + click via `ref`, or drive state changes via `javascript_tool` fetch/DOM calls, over raw coordinate clicks. **Critically: re-verify actual state (e.g. a direct API check) after each step in a scripted multi-click sequence**, especially before anything destructive — see bug #12, the one place this pass where skipping that caused a real (self-corrected) mistake.

---

## 14. Chronological Build Summary (what shipped, in order)

1. **Auth system.**
2. **Product & Inventory module.**
3. **Staff management.**
4. **Post-login landing fix.**
5. **Orders module** (cart, addresses, checkout, history, staff management).
6. **Favicon.**
7. **Order extras** (Buy Again, PDF invoice, order-number search).
8. **Payments (Razorpay)** — Pay Online Now / Pay Later, webhook + client verification.
9. **Retroactive "Pay Now" + back navigation** — reversed the "no retroactive payment" decision.
10. **Full site health check + fixes** — VariantManager placeholder fix, back navigation extended to admin/manager, 7 lint errors fixed, JWT secrets rotated, legal pages (Terms/Privacy/Refund) + footer, live Razorpay UPI/pricing investigation, reports dashboard, low-stock count bug, Buy Again investigation + item availability badges, out-of-stock badges on product pages.
11. **Five-feature batch** *(this pass)* — standalone My Addresses page, working Contact Us page, manual refund UI for staff, staff order editing (shipping/notes, scoped deliberately), bulk-order/quote-request flow (customer + staff sides).
12. **Refund customer notification** *(this pass)* — email + "Refunded" badge on the customer's own order page, on top of the staff-side refund marking from #11.
13. **Quote visibility fix** *(this pass)* — customers can now see their own bulk quote requests on `/orders`, closing a gap from #11 where the flow was staff-visible only.
14. **Map-based delivery-location picker** — discussed at length, pricing researched live against Google Maps Platform's India-specific rates (effectively ₹0/month at this store's scale). **Explicitly deferred by the user** ("remind me to add this later") — not built, no code written. Full detail preserved in persistent memory (`feature-map-location-picker`), not in this file.

---

## 15. Pending / Future Work (explicitly identified, not yet built)

1. **Enable UPI in the Razorpay Dashboard** — confirmed live that it's completely absent from checkout right now; this is an account-level toggle the client must flip, not fixable in code. Code (`UPI_QR_FIRST_CONFIG`) is ready and waiting.
2. **Real Razorpay webhook setup** — needs a public deployment URL; `RAZORPAY_WEBHOOK_SECRET` is still a placeholder. Also needs live-mode keys before real transactions.
3. **GST-compliant tax invoice** — needs the client's real GSTIN/HSN/tax-rate data.
4. **Resend domain verification** — needs the client to register a business domain first (none as of this snapshot), then verify it in Resend so real customers (not just the dev's own address) can receive email.
5. **Google OAuth consent screen → Production.**
6. **Fill in real business details on the Legal + Contact pages** — currently bracketed placeholders: `[Support Email Address]`, `[Support Phone Number]`, `[Business Address]`, `[Jurisdiction City, State]`.
7. **`CONTACT_EMAIL` in backend `.env`** is the developer's own address as a functional placeholder — swap for the client's real inbox before launch.
8. **Map-based delivery-location picker** — explicitly deferred by the user; pricing research done, see `feature-map-location-picker` in persistent memory.
9. **Real product catalog data** — mix of real (client-added) and placeholder/seed data right now.
10. **Full item-quantity order editing** — deliberately out of scope this pass (see §10); only shipping/notes editing was built. Would need stock re-validation + payment-total reconciliation design if actually wanted.
11. Stock movement audit log / history — suggested, not built.
12. Full product-catalog CSV import (current import only updates existing SKUs).
13. Admin-configurable low-stock threshold (hardcoded `10` on both backend `reports.service.ts` and frontend `constants.ts` — **two places to keep in sync by hand**, noted in code comments).
14. Real homepage build-out — `/` still redirects straight to `/products`.
15. Next.js 16 `middleware.ts` → `proxy.ts` migration — minor, non-urgent.
16. `react-hooks/no-unused-vars` warning in `LoginForm.tsx` (`getValues` unused) — harmless, never got around to it.
