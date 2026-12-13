import { Star } from "lucide-react";

export default function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <div role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={size} aria-hidden="true" fill={star <= rating ? "currentColor" : "none"} strokeWidth={1.5} />
      ))}
    </div>
  );
}
