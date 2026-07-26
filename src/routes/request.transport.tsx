import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { FieldMap } from "@/components/FieldMap";
import { ProviderCard } from "@/components/ProviderCard";
import { useAgriLink } from "@/lib/agrilink-store";
import {
  MARKETS,
  MARKET_PRICES,
  PLATFORM_FEE_RATE,
  PROVIDERS,
  estimateTransportPrice,
  formatKES,
} from "@/lib/agrilink-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/request/transport")({
  head: () => ({
    meta: [
      { title: "Move produce to market — AgriLink transport" },
      {
        name: "description",
        content:
          "Book a pickup, canter or lorry from your farm to a market or aggregation point, with fare estimated by distance and load before you commit.",
      },
      { property: "og:title", content: "Move produce to market — AgriLink transport" },
      {
        property: "og:description",
        content: "Distance-and-load based fares, matched to the right vehicle for your crop.",
      },
    ],
  }),
  component: TransportRequest,
});

const FRAGILE = ["Tomatoes", "Onions (bulb)"];

function TransportRequest() {
  const navigate = useNavigate();
  const { addJob, name } = useAgriLink();
  const [crop, setCrop] = useState(MARKET_PRICES[0].crop);
  const [destination, setDestination] = useState(MARKETS[0].name);
  const [tonnes, setTonnes] = useState(2);
  const [selected, setSelected] = useState<string | null>(null);

  const km = MARKETS.find((m) => m.name === destination)?.km ?? 20;
  const fragile = FRAGILE.includes(crop);

  const matches = useMemo(() => {
    return PROVIDERS.filter((p) => p.kind === "transport")
      .filter((p) => (p.capacity ?? 0) >= tonnes)
      .sort((a, b) => {
        const fa = fragile && a.services.some((s) => FRAGILE.includes(s)) ? -1 : 0;
        const fb = fragile && b.services.some((s) => FRAGILE.includes(s)) ? -1 : 0;
        return fa - fb || a.distanceKm - b.distanceKm;
      });
  }, [tonnes, fragile]);

  const provider = matches.find((p) => p.id === selected) ?? null;
  const price = provider ? estimateTransportPrice(provider, km, tonnes) : 0;
  const fee = price * PLATFORM_FEE_RATE;

  function submit() {
    if (!provider) return;
    const id = `job-${Date.now().toString(36)}`;
    addJob({
      id,
      kind: "transport",
      status: "requested",
      createdAt: Date.now(),
      providerId: provider.id,
      providerName: provider.name,
      farmerName: name,
      summary: `${crop} · ${tonnes}t to ${destination}`,
      detail: `${provider.equipment} · ${km} km`,
      price,
      etaMin: provider.etaMin,
      commission: fee,
      history: [{ status: "requested", at: Date.now() }],
    });
    toast.success(`Transport request sent to ${provider.name}`);
    navigate({ to: "/jobs/$jobId", params: { jobId: id } });
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Move your produce</h1>
        <p className="mt-2 text-muted-foreground">
          Fare = distance × rate, adjusted for load. Fragile crops are matched to gentler vehicles.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <div className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
            <div>
              <label htmlFor="crop" className="text-sm font-medium">
                Produce type
              </label>
              <select
                id="crop"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring/50"
              >
                {MARKET_PRICES.map((p) => (
                  <option key={p.crop}>{p.crop}</option>
                ))}
              </select>
              {fragile && (
                <p className="mt-2 text-xs text-accent-foreground">
                  Fragile load — transporters with gentle-handling vehicles are ranked first.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="dest" className="text-sm font-medium">
                Drop-off point
              </label>
              <select
                id="dest"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring/50"
              >
                {MARKETS.map((m) => (
                  <option key={m.name}>{m.name}</option>
                ))}
              </select>
              <p className="mt-2 text-xs text-muted-foreground">{km} km from your farm</p>
            </div>

            <div>
              <label htmlFor="load" className="text-sm font-medium">
                Load: <span className="font-bold">{tonnes} tonnes</span>
              </label>
              <input
                id="load"
                type="range"
                min={0.5}
                max={5}
                step={0.5}
                value={tonnes}
                onChange={(e) => {
                  setTonnes(Number(e.target.value));
                  setSelected(null);
                }}
                className="mt-3 w-full accent-[var(--primary)]"
              />
            </div>
          </div>

          <FieldMap
            providers={matches}
            selectedId={selected}
            onSelect={setSelected}
            label={`${matches.length} transporters can carry ${tonnes}t`}
          />
        </div>

        <div className="space-y-3">
          {matches.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
              No nearby vehicle can carry {tonnes}t in one run. Reduce the load or split it into two
              trips.
            </p>
          )}
          {matches.map((p) => (
            <ProviderCard
              key={p.id}
              provider={p}
              price={estimateTransportPrice(p, km, tonnes)}
              selected={p.id === selected}
              onSelect={() => setSelected(p.id)}
            />
          ))}

          {provider && (
            <div className="sticky bottom-4 rounded-2xl border border-border bg-card p-5 shadow-lift">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">
                    {km} km · {tonnes}t
                  </dt>
                  <dd>{formatKES(price - fee)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">
                    Platform fee ({Math.round(PLATFORM_FEE_RATE * 100)}%)
                  </dt>
                  <dd>{formatKES(fee)}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-2 font-semibold">
                  <dt>Total fare</dt>
                  <dd>{formatKES(price)}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={submit}
                className={cn(
                  "mt-4 w-full rounded-xl bg-field px-5 py-3 font-semibold text-primary-foreground shadow-lift",
                )}
              >
                Book {provider.name.split(" ")[0]}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
