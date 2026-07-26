import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({
  value,
  onChange,
  size = "sm",
}: {
  value: number;
  onChange?: (v: number) => void;
  size?: "sm" | "lg";
}) {
  const cls = size === "lg" ? "size-7" : "size-3.5";
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role={onChange ? "group" : "img"}
      aria-label={onChange ? undefined : `${value.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const star = (
          <Star
            className={cn(
              cls,
              n <= Math.round(value) ? "fill-accent text-accent" : "text-muted-foreground/40",
            )}
          />
        );
        if (!onChange) return <span key={n}>{star}</span>;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            className="transition-transform hover:scale-110"
          >
            {star}
          </button>
        );
      })}
    </span>

  );
}
