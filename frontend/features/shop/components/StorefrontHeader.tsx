"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ClipboardList,
  LayoutDashboard,
  Mail,
  Menu,
  Package,
  ShoppingCart,
  User as UserIcon,
  X,
} from "lucide-react";

import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/context/CartContext";
import CartMiniPanel from "@/features/cart/components/CartMiniPanel";
import NotificationBell from "@/features/notifications/components/NotificationBell";
import ThemeToggle from "@/features/theme/components/ThemeToggle";
import LanguageToggle from "@/features/i18n/components/LanguageToggle";
import { useT } from "@/features/i18n/context/LanguageContext";
import BrandLogo from "@/components/ui/brand-logo";
import Tooltip from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { CLOSE_FLYOUTS_EVENT } from "@/lib/uiEvents";
import { smoothScrollToElement, smoothScrollToTop } from "@/lib/smoothScroll";

// The transparent border on the inactive state matters: it reserves the same
// 1px the active outline occupies, so marking a tab active can't nudge the
// row of links sideways.
const NAV_LINK_BASE =
  "flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border px-3 py-3 text-base font-medium md:px-3 md:py-2 md:text-sm";

// The current tab is the one place an accent earns its keep on every page:
// exactly one element, and it answers "where am I?". Everything else in the
// nav stays neutral so this stays the thing your eye finds.
const NAV_LINK_ACTIVE =
  "border-brand-accent/40 bg-brand-accent/[0.07] text-brand-accent";

const NAV_LINK_IDLE =
  "border-transparent text-ink-700 hover:bg-ink-100 hover:text-brand";

export default function StorefrontHeader() {
  const t = useT();
  const { user } = useAuth();
  const { itemCount } = useCart();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  // Sub-pages count as their section, so a product detail page still shows
  // "Products" as the current tab.
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const navLinkClass = (href: string) =>
    cn(NAV_LINK_BASE, isActive(href) ? NAV_LINK_ACTIVE : NAV_LINK_IDLE);

  useEffect(() => {
    if (!cartOpen) return;

    // Matched via a data attribute so the trigger button and the panel it
    // opens are treated as one unit — otherwise a click on a link inside the
    // panel reads as "outside" and closes it before the click lands.
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-cart-root]")) {
        setCartOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [cartOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    // Same "treat trigger + panel as one unit" matching used for the cart
    // above, so a tap on the hamburger button itself (which toggles menuOpen
    // separately) isn't double-counted as an outside click that reopens it.
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-mobile-menu-root]")) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [menuOpen]);

  // Closes this flyout when another one (notifications, or this same menu
  // from elsewhere) is about to open, so only one is ever visible.
  useEffect(() => {
    const closeAll = () => {
      setCartOpen(false);
      setMenuOpen(false);
    };
    window.addEventListener(CLOSE_FLYOUTS_EVENT, closeAll);
    return () => window.removeEventListener(CLOSE_FLYOUTS_EVENT, closeAll);
  }, []);

  const dashboardHref =
    user?.role === "ADMIN" ? "/admin" : user?.role === "MANAGER" ? "/manager" : null;

  const cartButton = (
    <Tooltip content={t("nav.cart")}>
      <button
        type="button"
        onClick={() => {
          const next = !cartOpen;
          if (next) window.dispatchEvent(new Event(CLOSE_FLYOUTS_EVENT));
          setCartOpen(next);
        }}
        aria-label={t("nav.toggleCart")}
        className="relative rounded-xl p-2.5 text-ink-600 hover:bg-ink-100 hover:text-brand"
      >
        <ShoppingCart className="h-6 w-6" />
        {/* Badge uses the brand accent, not brand blue: in blue chrome a blue
            badge is invisible, and this is the one number a shopper must notice. */}
        {itemCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-accent px-1 text-[11px] font-semibold text-brand-accent-foreground">
            {itemCount}
          </span>
        )}
      </button>
    </Tooltip>
  );

  // Already on the catalogue: glide down past the banner to the product list
  // instead of jumping. From any other page this is an ordinary link and
  // lands on the same section.
  const handleProductsClick = (e: React.MouseEvent) => {
    setMenuOpen(false);
    if (pathname !== "/products") return;

    const target = document.getElementById("our-products");
    if (!target) return;

    e.preventDefault();
    smoothScrollToElement(target);
  };

  // The logo links to "/", which immediately redirects to "/products" — from
  // the catalogue itself that round trip just snaps the page back to the top
  // with no animation. Easing straight there instead matches the same glide
  // the "Products" nav link already does in the other direction.
  const handleLogoClick = (e: React.MouseEvent) => {
    setMenuOpen(false);
    if (pathname !== "/products") return;

    e.preventDefault();
    smoothScrollToTop();
  };

  const navLinks = (
    <>
      <Link
        href="/products#our-products"
        onClick={handleProductsClick}
        aria-current={isActive("/products") ? "page" : undefined}
        className={navLinkClass("/products")}
      >
        <Package className="h-5 w-5 md:h-4 md:w-4" /> {t("nav.products")}
      </Link>

      <Link
        href="/about"
        onClick={() => setMenuOpen(false)}
        aria-current={isActive("/about") ? "page" : undefined}
        className={navLinkClass("/about")}
      >
        <Building2 className="h-5 w-5 md:h-4 md:w-4" /> {t("nav.about")}
      </Link>

      <Link
        href="/contact"
        onClick={() => setMenuOpen(false)}
        aria-current={isActive("/contact") ? "page" : undefined}
        className={navLinkClass("/contact")}
      >
        <Mail className="h-5 w-5 md:h-4 md:w-4" /> {t("nav.contact")}
      </Link>

      {user && (
        <Link
          href="/orders"
          onClick={() => setMenuOpen(false)}
          aria-current={isActive("/orders") ? "page" : undefined}
          className={navLinkClass("/orders")}
        >
          <ClipboardList className="h-5 w-5 md:h-4 md:w-4" /> {t("nav.orders")}
        </Link>
      )}

      {dashboardHref && (
        <Link
          href={dashboardHref}
          onClick={() => setMenuOpen(false)}
          aria-current={isActive(dashboardHref) ? "page" : undefined}
          className={navLinkClass(dashboardHref)}
        >
          <LayoutDashboard className="h-5 w-5 md:h-4 md:w-4" /> {t("nav.dashboard")}
        </Link>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-20 px-3 pt-3 sm:px-4">
      {/* Floating glass bar — translucent, blurred, and inset from the
          viewport edges, rather than a flat strip flush against the top. */}
      <div className="relative mx-auto max-w-6xl rounded-2xl border border-ink-200/40 bg-surface/30 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
        {/* Faint construction blueprint watermark, fading into the header
            background toward the bottom rather than ending in a hard edge. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-56 overflow-hidden xl:block"
        >
          <Image
            src="/images/backgrounds/construction-blueprint.png"
            alt=""
            fill
            className="object-cover object-top opacity-[0.08]"
            style={{
              maskImage: "linear-gradient(to bottom, black 45%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 45%, transparent 100%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          {/* Logo and primary nav grouped into one flex item, so the outer
              row only has two top-level children (this group, and the
              account tools). With three separate children, `justify-between`
              splits the leftover space into two EQUAL gaps regardless of
              each item's own width — that's what put the "centered" nav in a
              lopsided spot once the account tools got narrower than the logo
              (a guest sees no Orders/Dashboard/profile link). Grouping them
              keeps the nav snug against the logo and puts the only real gap
              where it belongs: between this group and the icons. */}
          <div className="flex min-w-0 items-center gap-6">
            {/* Only shrinkable below `sm`: signed in, the bell + cart + menu
                buttons leave less room than the one-line wordmark needs on a
                phone, and a non-shrinking logo pushed the icons out past the
                screen edge (which also made mobile browsers zoom the page out).
                Letting it wrap to two lines gives the room back. */}
            <Link href="/" onClick={handleLogoClick} className="min-w-0 shrink sm:shrink-0">
              {/* Shows the wordmark on mobile too, just smaller — not as an h1,
                  since each page already has its own heading and a second one
                  here would compete with it for SEO/accessibility purposes.
                  Visibility lives on wrapper spans: putting `hidden` directly on
                  BrandLogo collides with its own `inline-flex`, and equal-specificity
                  display utilities resolve by stylesheet order, not class order. */}
              <span className="hidden sm:block">
                <BrandLogo size="md" tagline={t("nav.tagline")} priority />
              </span>
              <span className="block sm:hidden">
                <BrandLogo size="sm" priority />
              </span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {navLinks}
            </nav>
          </div>

          {/* Account tools, ordered least- to most-personal: notifications,
              cart, then the account itself. Shared across breakpoints rather
              than duplicated per-breakpoint — the bell polls on its own, so a
              second mounted copy would double the request rate. */}
          {/* -mr-2.5 on mobile: the icon buttons carry 10px of invisible padding,
              which would otherwise leave the menu button's icon inset from the
              bar's right edge while the logo sits flush on the left. */}
          <div className="-mr-2.5 flex items-center gap-1 md:mr-0 md:border-l md:border-ink-200/60 md:pl-3">
            {/* Language/theme move into the hamburger menu on mobile — kept
                here for desktop, where there's room for them inline. */}
            <div className="hidden md:flex md:items-center md:gap-1">
              <LanguageToggle />
              <ThemeToggle />
            </div>

            {user && <NotificationBell />}

            <div data-cart-root className="relative">
              {cartButton}
              {cartOpen && (
                <div className="fixed inset-x-4 top-16 z-30 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2">
                  <CartMiniPanel onNavigate={() => setCartOpen(false)} />
                </div>
              )}
            </div>

            {user ? (
              <Link
                href="/profile"
                aria-current={isActive("/profile") ? "page" : undefined}
                className={cn(
                  "relative hidden items-center gap-1 rounded-xl border px-3 py-2 text-sm font-medium md:flex",
                  isActive("/profile")
                    ? NAV_LINK_ACTIVE
                    : "border-transparent text-ink-600 hover:bg-ink-100 hover:text-brand"
                )}
              >
                <UserIcon className="h-5 w-5" /> {user.firstName}
                {(!user.phone || !user.termsAcceptedAt) && (
                  <span
                    aria-hidden
                    className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-orange-500"
                  />
                )}
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-xl bg-brand-solid px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-solid-hover md:block"
              >
                {t("nav.signIn")}
              </Link>
            )}

            <button
              type="button"
              data-mobile-menu-root
              onClick={() => {
                const next = !menuOpen;
                if (next) window.dispatchEvent(new Event(CLOSE_FLYOUTS_EVENT));
                setMenuOpen(next);
              }}
              aria-label={t("nav.toggleMenu")}
              className="rounded-xl p-2.5 text-ink-600 hover:bg-ink-100 hover:text-brand md:hidden"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown panel */}
        {menuOpen && (
          <nav
            data-mobile-menu-root
            className="relative z-10 border-t border-ink-200/60 px-4 pb-4 pt-2 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks}

              {/* Two equal halves, with the same 12px above (to the divider)
                  and below (to the Sign In button), so the block is symmetric
                  instead of left-heavy and cramped against the button. */}
              <div className="mb-2 mt-2 grid grid-cols-2 gap-2 border-t border-ink-200/60 pt-3">
                <LanguageToggle className="h-11 w-full justify-center" />
                <ThemeToggle className="h-11 w-full" />
              </div>
              {user ? (
                <Link
                  href="/profile"
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive("/profile") ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-1 rounded-xl border px-3 py-3 text-base font-medium",
                    isActive("/profile")
                      ? NAV_LINK_ACTIVE
                      : "border-transparent text-ink-600 hover:bg-ink-100 hover:text-brand"
                  )}
                >
                  <UserIcon className="h-5 w-5" /> Signed in as {user.firstName}
                  {(!user.phone || !user.termsAcceptedAt) && (
                    <span className="ml-auto rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-orange-700">
                      Complete profile
                    </span>
                  )}
                </Link>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-brand-solid px-3 py-3 text-center text-base font-semibold text-white hover:bg-brand-solid-hover"
                >
                  {t("nav.signIn")}
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
