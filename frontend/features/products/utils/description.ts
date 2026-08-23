import type { Language } from "@/features/i18n/translations";

/** Only the description carries translations; name and SKU stay as entered. */
interface TranslatableProduct {
  description: string | null;
  descriptionHi: string | null;
  descriptionMr: string | null;
}

/**
 * The description to show for the reader's language.
 *
 * Falls back to English whenever a translation is missing rather than
 * rendering nothing: a customer reading Marathi would still rather see the
 * English spec than an empty space where the product details should be. That
 * also means a newly added product is publishable straight away, with
 * translations filled in later.
 */
export const localisedDescription = (
  product: TranslatableProduct,
  language: Language
): string | null => {
  const translated =
    language === "hi"
      ? product.descriptionHi
      : language === "mr"
        ? product.descriptionMr
        : null;

  return translated?.trim() || product.description;
};

/** True when the reader is seeing English because no translation exists yet. */
export const isDescriptionUntranslated = (
  product: TranslatableProduct,
  language: Language
): boolean => {
  if (language === "en") return false;
  const translated =
    language === "hi" ? product.descriptionHi : product.descriptionMr;
  return !translated?.trim() && Boolean(product.description);
};
