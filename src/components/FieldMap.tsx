import { MapPin, Truck, Tractor } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Provider } from "@/lib/agrilink-data";

type Props = {
  providers: Provider[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
  label?: string;
};

export function FieldMap({ providers, selectedId, onSelect, className, label }: Props) {
  return (
    <div
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted field-grid shadow-soft",
        className,
      )}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-transparent to-primary/10" />

      {/* farmer position */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="absolute inset-0 rounded-full bg-primary/40 animate-radar" />
        <span className="relative flex size-9 items-center justify-center rounded-full bg-field text-primary-foreground shadow-lift">
          <MapPin className="size-4" />
        </span>
      </div>

      {providers.map((p) => {
        const active = p.id === selectedId;
        const Icon = p.kind === "machine" ? Tractor : Truck;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onSelect?.(p.id)}
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border p-2 transition-all",
              active
                ? "scale-110 border-accent bg-harvest text-accent-foreground shadow-lift"
                : "border-border bg-card text-foreground shadow-soft hover:scale-105",
            )}
            aria-label={`${p.name}, ${p.distanceKm} km away`}
          >
            <Icon className="size-4" />
          </button>
        );
      })}

      <span className="absolute bottom-3 left-3 rounded-full bg-card/90 px-3 py-1 text-xs font-medium text-muted-foreground">
        {label ?? "Nearby providers within 15 km"}
      </span>
    </div>
  );
}
