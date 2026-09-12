"use client";

import { useEffect, useState } from "react";
import { MessageSquareHeart, Star } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { listAllReviews } from "@/features/reviews/api/reviews.api";
import { AdminReviewEntry } from "@/features/reviews/types/review.types";
import { SpinnerBlock } from "@/components/ui/spinner";

export default function RecentReviewsPanel() {
  const [reviews, setReviews] = useState<AdminReviewEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listAllReviews(50)
      .then((res) => setReviews(res.data.reviews))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load reviews")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card className="rounded-2xl border border-ink-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-700">
        <MessageSquareHeart className="h-5 w-5 text-brand" /> Recent Reviews
      </h2>
      <p className="mt-1 text-sm text-ink-500">
        Customer feedback site-wide, most recent first.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <SpinnerBlock />
        ) : reviews.length === 0 ? (
          <p className="text-sm text-ink-400">No reviews submitted yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="rounded-xl border border-ink-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-ink-800">
                      {r.user.firstName} {r.user.lastName}
                      <span className="ml-2 text-xs font-normal text-ink-400">
                        {r.user.email}
                      </span>
                    </p>
                    <div className="mt-1 flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < r.rating ? "fill-amber-400 text-amber-400" : "text-ink-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="text-right text-xs text-ink-400">
                    <p>{r.order.orderNumber}</p>
                    <p>{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                {r.comment && (
                  <p className="mt-2 text-sm text-ink-600">{r.comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
