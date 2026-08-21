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
import { formatPrice } from "@/features/products/utils/format";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useCart } from "@/features/cart/context/CartContext";

export default function ProductDetailPage() {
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
        <BackButton href="/products" label="Back to Products" className="mb-6" />
        <ProductDetailSkeleton />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#214B8F]">Product not found</h1>
        <p className="mt-2 text-slate-500">{error}</p>
      </main>
    );
  }

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const activeVariants = product.variants.filter((v) => v.isActive);
  const isOutOfStock = activeVariants.every((v) => v.stock === 0);

  const activeImage = product.images[selectedImageIndex];

  const cartItem = cart?.items.find((i) => i.variantId === selectedVariant?.id);

  const handleAddToCart = async () => {
    if (!selectedVariant) return;

    if (!user) {
      router.push(`/login?next=/products/${product.slug}`);
      return;
    }

    setError(null);
    setAddedMessage(null);
    setAdding(true);

    try {
      await addItem(selectedVariant.id, quantity);
      setAddedMessage(`Added ${quantity} to cart.`);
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
      router.push(`/login?next=/products/${product.slug}`);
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
      <BackButton href="/products" label="Back to Products" className="mb-6" />

      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-slate-50">
            {activeImage ? (
              <Image
                src={activeImage.url}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-300">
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
                      ? "border-[#214B8F]"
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
          <p className="text-sm font-medium uppercase tracking-wide text-slate-400">
            {product.category.name}
          </p>
          <h1 className="mt-1 text-[clamp(1.5rem,2vw+1rem,2rem)] font-bold text-[#214B8F]">
            {product.name}
          </h1>

          {isOutOfStock && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
              <AlertTriangle className="h-3 w-3" /> Out of Stock
            </span>
          )}

          {product.description && (
            <p className="mt-4 text-slate-600">{product.description}</p>
          )}

          {product.datasheetUrl && (
            <a
              href={product.datasheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[#214B8F] hover:underline"
            >
              <FileText className="h-4 w-4" /> Download Technical Data Sheet
            </a>
          )}

          {product.variants.length > 0 && (
            <div className="mt-6 space-y-3">
              <p className="text-sm font-medium text-slate-700">Select size</p>
              <VariantSelector
                variants={product.variants}
                selectedId={selectedVariantId}
                onSelect={setSelectedVariantId}
              />
            </div>
          )}

          {selectedVariant && (
            <p className="mt-6 text-3xl font-bold text-slate-800">
              {formatPrice(selectedVariant.price)}
            </p>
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

          {selectedVariant && selectedVariant.stock > 0 && cartItem ? (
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
                <span className="text-sm text-slate-500">
                  {syncing ? "Updating..." : `${selectedVariant.stock} in stock`}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Changes save to your cart automatically. Set to 0 to remove.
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
                  <span className="text-sm text-slate-500">
                    {selectedVariant.stock} in stock
                  </span>
                </div>
              )}

              <Button
                disabled={!selectedVariant || selectedVariant.stock === 0 || adding}
                onClick={handleAddToCart}
                className="mt-6 h-12 w-full rounded-xl bg-[#214B8F] text-base hover:bg-[#173A70]"
              >
                <ShoppingCart className="mr-1 h-5 w-5" />
                {!selectedVariant || selectedVariant.stock === 0
                  ? "Out of Stock"
                  : adding
                    ? "Adding..."
                    : "Add to Cart"}
              </Button>
            </>
          )}

          {selectedVariant && selectedVariant.stock > 0 && (
            <button
              type="button"
              onClick={handleBulkQuoteClick}
              className="mt-3 flex w-full items-center justify-center gap-1 rounded-xl border border-dashed border-[#214B8F]/40 py-2.5 text-sm font-medium text-[#214B8F] hover:bg-[#214B8F]/5"
            >
              <Layers className="h-4 w-4" /> Ordering in bulk? Get dealer pricing
            </button>
          )}
        </div>
      </div>

      <FrequentlyBoughtTogether productId={product.id} />
    </main>
  );
}
