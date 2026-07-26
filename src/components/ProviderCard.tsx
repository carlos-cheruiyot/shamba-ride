import { Truck, Tractor, BadgeCheck, Clock, MapPin } from "lucide-react";
import { Stars } from "./Stars";
import { cn } from "@/lib/utils";
import { formatKES, type Provider } from "@/lib/agrilink-data";

export function ProviderCard({
  provider,
  price,
  selected,
  onSelect,
}: {
  provider: Provider;
  price: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const Icon = provider.kind === "machine" ? Tractor : Truck;
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full rounded-2xl border p-4 text-left shadow-soft transition-all",
        selected
          ? "border-primary bg-secondary ring-2 ring-ring/40"
          : "border-border bg-card hover:-translate-y-0.5",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-semibold">{provider.name}</h3>
            {provider.verified && <BadgeCheck className="size-4 shrink-0 text-primary" />}
          </div>
          <p className="truncate text-sm text-muted-foreground">{provider.equipment}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Stars value={provider.rating} /> {provider.rating.toFixed(1)} ({provider.jobsDone})
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5" /> {provider.distanceKm} km
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" /> {provider.etaMin} min
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-lg font-bold">{formatKES(price)}</p>
          <p className="text-xs text-muted-foreground">
            {formatKES(provider.rate)}/{provider.rateUnit}
          </p>
        </div>
      </div>
    </button>
  );
}
