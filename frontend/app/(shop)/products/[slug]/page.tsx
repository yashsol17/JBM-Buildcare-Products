"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { AlertTriangle, Check, FileText, Layers, Package, ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import BackButton from "@/components/ui/back-button";
import QuantityStepper from "@/components/ui/quantity-stepper";
import { getProduct } from "@/features/products/api/products.api";
import { Product } from "@/features/products/types/product.types";
import VariantSelector from "@/features/products/components/VariantSelector";
import FrequentlyBoughtTogether from "@/features/products/components/FrequentlyBoughtTogether";
import ProductDetailSkeleton from "@/features/products/components/ProductDetailSkeleton";
import { formatPriceRange } from "@/features/products/utils/format";
import DiscountedPrice from "@/features/products/components/DiscountedPrice";
import { ApiError } from "@/lib/api";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/context/CartContext";
import SignInPrompt from "@/features/auth/components/SignInPrompt";
import { useLanguage } from "@/features/i18n/context/LanguageContext";
import {
  isDescriptionUntranslated,
  localisedDescription,
} from "@/features/products/utils/description";

export default function ProductDetailPage() {
  const { t, language } = useLanguage();
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { cart, addItem, updateItem, removeItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [addedMessage, setAddedMessage] = useState<string | null>(null);
  // What a guest was trying to do when they hit the account wall — drives
  // the prompt's wording, and null means the prompt is closed.
  const [signInPromptFor, setSignInPromptFor] = useState<string | null>(null);

  useEffect(() => {
    getProduct(params.slug)
      .then((res) => {
        setProduct(res.data.product);
        setSelectedVariantId(res.data.product.variants[0]?.id ?? "");
      })
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "Product not found");
      })
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10">
        <BackButton href="/products" label={t("products.backToProducts")} className="mb-6" />
        <ProductDetailSkeleton />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-brand">{t("products.notFound")}</h1>
        <p className="mt-2 text-ink-500">{error}</p>
      </main>
    );
  }

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const activeVariants = product.variants.filter((v) => v.isActive);
  // A quote-only product carries no stock by design, so the usual
  // "everything is at zero" test would brand it Out of Stock.
  const isOutOfStock =
    !product.enquiryOnly && activeVariants.every((v) => v.stock === 0);
  const isRanged = Boolean(selectedVariant?.priceMax);

  const activeImage = product.images[selectedImageIndex];

  const cartItem = cart?.items.find((i) => i.variantId === selectedVariant?.id);

  const description = product ? localisedDescription(product, language) : null;
  const showsEnglishFallback = product
    ? isDescriptionUntranslated(product, language)
    : false;

  const handleAddToCart = async () => {
    if (!selectedVariant) return;

    setError(null);
    setAddedMessage(null);
    setAdding(true);

    try {
      await addItem(selectedVariant.id, quantity);
      setAddedMessage(t("products.addedToCart", { count: quantity }));
      setQuantity(1);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add to cart");
    } finally {
      setAdding(false);
    }
  };

  const handleBulkQuoteClick = async () => {
    if (!selectedVariant) return;

    if (!user) {
      setSignInPromptFor(t("auth.actionBulkQuote"));
      return;
    }

    setError(null);

    try {
      if (!cartItem && selectedVariant.stock > 0) {
        await addItem(selectedVariant.id, quantity);
      }
      router.push("/cart");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update cart");
    }
  };

  // Once an item is in the cart, the stepper writes straight through to the
  // cart (Amazon-style) instead of requiring another "Add to Cart" click.
  const handleCartQuantityChange = async (next: number) => {
    if (!cartItem) return;

    setError(null);
    setAddedMessage(null);
    setSyncing(true);

    try {
      if (next <= 0) {
        await removeItem(cartItem.id);
      } else {
        await updateItem(cartItem.id, next);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update cart");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <BackButton href="/products" label={t("products.backToProducts")} className="mb-6" />

      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-ink-50">
            {activeImage ? (
              <Image
                src={activeImage.url}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-ink-300">
                <Package className="h-16 w-16" />
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, index) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 ${
                    index === selectedImageIndex
                      ? "border-brand"
                      : "border-transparent"
                  }`}
                >
                  <Image src={img.url} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-ink-400">
            {product.category.name}
          </p>
          <h1 className="mt-1 text-[clamp(1.5rem,2vw+1rem,2rem)] font-bold text-brand">
            {product.name}
          </h1>

          {isOutOfStock && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
              <AlertTriangle className="h-3 w-3" /> {t("products.outOfStock")}
            </span>
          )}

          {description && (
            <div className="mt-4">
              <p className="text-ink-600">{description}</p>

              {/* Says plainly that this paragraph is the English original,
                  so a Hindi or Marathi reader isn't left wondering whether
                  the switch failed. */}
              {showsEnglishFallback && (
                <p className="mt-1.5 text-xs text-ink-400">
                  {t("products.descriptionInEnglish")}
                </p>
              )}
            </div>
          )}

          {product.datasheetUrl && (
            <a
              href={product.datasheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
            >
              <FileText className="h-4 w-4" /> {t("products.datasheet")}
            </a>
          )}

          {product.variants.length > 0 && (
            <div className="mt-6 space-y-3">
              <p className="text-sm font-medium text-ink-700">{t("products.selectPack")}</p>
              <VariantSelector
                variants={product.variants}
                selectedId={selectedVariantId}
                onSelect={setSelectedVariantId}
                enquiryOnly={product.enquiryOnly}
              />
            </div>
          )}

          {selectedVariant && (
            <div className="mt-6">
              {product.enquiryOnly && !isRanged ? (
                <p className="text-2xl font-bold text-brand">
                  {t("products.onRequest")}
                </p>
              ) : isRanged ? (
                <p className="text-3xl font-bold text-ink-800">
                  {formatPriceRange(selectedVariant.price, selectedVariant.priceMax)}
                </p>
              ) : (
                <DiscountedPrice
                  price={selectedVariant.price}
                  discountPercent={selectedVariant.discountPercent}
                  discountAmount={selectedVariant.discountAmount}
                  size="detail"
                />
              )}

              {product.enquiryOnly && (
                <p className="mt-2 max-w-prose text-sm text-ink-500">
                  {t(isRanged ? "products.rangeHint" : "products.enquiryHint")}
                </p>
              )}
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
          {addedMessage && (
            <p className="mt-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
              {addedMessage}
            </p>
          )}

          {product.enquiryOnly ? (
            <Button
              onClick={handleBulkQuoteClick}
              className="mt-6 h-12 w-full rounded-xl bg-brand-solid text-base hover:bg-brand-solid-hover"
            >
              <FileText className="mr-1.5 h-5 w-5" />
              {t("products.askForQuote")}
            </Button>
          ) : selectedVariant && selectedVariant.stock > 0 && cartItem ? (
            <div className="mt-6">
              <p className="mb-2 flex items-center gap-1 text-sm font-medium text-green-700">
                <Check className="h-4 w-4" /> In your cart
              </p>
              <div className="flex items-center gap-3">
                <QuantityStepper
                  value={cartItem.quantity}
                  min={0}
                  max={selectedVariant.stock}
                  disabled={syncing}
                  onChange={handleCartQuantityChange}
                />
                <span className="text-sm text-ink-500">
                  {syncing ? (
                    <Spinner />
                  ) : (
                    t("products.inStock")
                  )}
                </span>
              </div>
              <p className="mt-2 text-xs text-ink-400">
                {t("products.cartAutoSave")}
              </p>
            </div>
          ) : (
            <>
              {selectedVariant && selectedVariant.stock > 0 && (
                <div className="mt-6 flex items-center gap-3">
                  <QuantityStepper
                    value={quantity}
                    min={1}
                    max={selectedVariant.stock}
                    onChange={setQuantity}
                  />
                  <span className="text-sm text-ink-500">
                    {t("products.inStock")}
                  </span>
                </div>
              )}

              <Button
                disabled={!selectedVariant || selectedVariant.stock === 0 || adding}
                onClick={handleAddToCart}
                className="mt-6 h-12 w-full rounded-xl bg-brand-solid text-base hover:bg-brand-solid-hover"
              >
                <ShoppingCart className="mr-1 h-5 w-5" />
                {!selectedVariant || selectedVariant.stock === 0
                  ? t("products.outOfStock")
                  : adding
                    ? t("products.adding")
                    : t("products.addToCart")}
              </Button>
            </>
          )}

          {!product.enquiryOnly && selectedVariant && selectedVariant.stock > 0 && (
            <button
              type="button"
              onClick={handleBulkQuoteClick}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-brand bg-brand-subtle py-3 text-sm font-semibold text-brand shadow-sm transition-colors hover:bg-brand-solid hover:text-white"
            >
              <Layers className="h-4 w-4" /> {t("products.bulkPricing")}
            </button>
          )}
        </div>
      </div>

      <FrequentlyBoughtTogether productId={product.id} />

      <SignInPrompt
        open={signInPromptFor !== null}
        onClose={() => setSignInPromptFor(null)}
        action={signInPromptFor ?? ""}
        next={`/products/${product.slug}`}
      />
    </main>
  );
}
