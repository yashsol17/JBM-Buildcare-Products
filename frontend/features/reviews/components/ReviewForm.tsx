"use client";

import { useEffect, useState } from "react";
import { Star, Check } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";
import { getReviewForOrder, submitReview } from "../api/reviews.api";
import { Review } from "../types/review.types";
import { SpinnerBlock } from "@/components/ui/spinner";

interface ReviewFormProps {
  orderId: string;
  orderNumber: string;
}

export default function ReviewForm({ orderId, orderNumber }: ReviewFormProps) {
  const t = useT();
  const [existing, setExisting] = useState<Review | null | undefined>(undefined);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getReviewForOrder(orderId)
      .then((res) => setExisting(res.data.review))
      .catch(() => setExisting(null));
  }, [orderId]);

  const handleSubmit = async () => {
    setError(null);

    if (rating === 0) {
      setError(t("review.pickRating"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitReview({
        orderId,
        rating,
        comment: comment.trim() || undefined,
      });
      setExisting(res.data.review);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  if (existing === undefined) {
    return <SpinnerBlock />;
  }

  if (existing) {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
        <p className="flex items-center gap-1.5 font-medium text-green-800">
          <Check className="h-4 w-4" /> Thanks for your feedback on {orderNumber}
        </p>
        <div className="mt-2 flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-5 w-5 ${
                i < existing.rating ? "fill-amber-400 text-amber-400" : "text-ink-200"
              }`}
            />
          ))}
        </div>
        {existing.comment && (
          <p className="mt-2 text-sm text-green-800">{existing.comment}</p>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-ink-200 p-5">
      <p className="font-medium text-ink-800">{t("review.heading")}</p>
      <p className="mt-1 text-sm text-ink-500">
        {t("review.subheading", { orderNumber })}
      </p>

      <div
        className="mt-4 flex items-center gap-1"
        onMouseLeave={() => setHoverRating(0)}
      >
        {Array.from({ length: 5 }).map((_, i) => {
          const value = i + 1;
          const filled = value <= (hoverRating || rating);
          return (
            <button
              key={value}
              type="button"
              aria-label={t("review.rateStars", { count: value })}
              onClick={() => setRating(value)}
              onMouseEnter={() => setHoverRating(value)}
              className="p-0.5"
            >
              <Star
                className={`h-8 w-8 transition-colors ${
                  filled ? "fill-amber-400 text-amber-400" : "text-ink-200"
                }`}
              />
            </button>
          );
        })}
      </div>

      <Textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={t("review.commentPlaceholder")}
        className="mt-4"
        rows={3}
      />

      {error && (
        <p className="mt-2 rounded-lg bg-destructive/10 px-3 py-1.5 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={submitting}
        className="mt-4 rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
      >
        {submitting ? t("review.submitting") : t("review.submit")}
      </Button>
    </div>
  );
}
