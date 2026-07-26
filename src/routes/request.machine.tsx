import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { FieldMap } from "@/components/FieldMap";
import { ProviderCard } from "@/components/ProviderCard";
import { useAgriLink } from "@/lib/agrilink-store";
import {
  MACHINE_SERVICES,
  PLATFORM_FEE_RATE,
  PROVIDERS,
  estimateMachinePrice,
  formatKES,
} from "@/lib/agrilink-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/request/machine")({
  head: () => ({
    meta: [
      { title: "Request a tractor or harvester — AgriLink" },
      {
        name: "description",
        content:
          "Pick a service, enter your acreage and see nearby verified machine operators with upfront per-acre pricing and arrival estimates.",
      },
      { property: "og:title", content: "Request a tractor or harvester — AgriLink" },
      {
        property: "og:description",
        content: "Geo-matched machine operators with transparent per-acre pricing.",
      },
    ],
  }),
  component: MachineRequest,
});

function MachineRequest() {
  const navigate = useNavigate();
  const { addJob, name } = useAgriLink();
  const [service, setService] = useState<string>("Ploughing");
  const [acres, setAcres] = useState(2);
  const [date, setDate] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const matches = useMemo(
    () =>
      PROVIDERS.filter((p) => p.kind === "machine" && p.services.includes(service)).sort(
        (a, b) => a.distanceKm - b.distanceKm,
      ),
    [service],
  );

  const provider = matches.find((p) => p.id === selected) ?? null;
  const price = provider ? estimateMachinePrice(provider, acres) : 0;
  const fee = price * PLATFORM_FEE_RATE;

  function submit() {
    if (!provider) return;
    const id = `job-${Date.now().toString(36)}`;
    addJob({
      id,
      kind: "machine",
      status: "requested",
      createdAt: Date.now(),
      providerId: provider.id,
      providerName: provider.name,
      farmerName: name,
      summary: `${service} · ${acres} acre${acres === 1 ? "" : "s"}`,
      detail: `${provider.equipment}${date ? ` · ${date}` : ""}`,
      price,
      etaMin: provider.etaMin,
      commission: fee,
      history: [{ status: "requested", at: Date.now() }],
    });
    toast.success(`Request sent to ${provider.name}`);
    navigate({ to: "/jobs/$jobId", params: { jobId: id } });
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Request farm machinery</h1>
        <p className="mt-2 text-muted-foreground">
          Price is acreage × the operator's published rate. Nothing is negotiated at the gate.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <p className="text-sm font-medium">Service needed</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {MACHINE_SERVICES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setService(s);
                    setSelected(null);
                  }}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                    s === service
                      ? "border-primary bg-field text-primary-foreground"
                      : "border-border bg-background hover:bg-secondary",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="mt-6">
              <label htmlFor="acres" className="text-sm font-medium">
                Acreage: <span className="font-bold">{acres} acres</span>
              </label>
              <input
                id="acres"
                type="range"
                min={0.5}
                max={30}
                step={0.5}
                value={acres}
                onChange={(e) => setAcres(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--primary)]"
              />
            </div>

            <div className="mt-5">
              <label htmlFor="date" className="text-sm font-medium">
                Preferred date
              </label>
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring/50"
              />
            </div>
          </div>

          <FieldMap
            providers={matches}
            selectedId={selected}
            onSelect={setSelected}
            label={`${matches.length} operators offering ${service.toLowerCase()}`}
          />
        </div>

        <div className="space-y-3">
          {matches.length === 0 && (
            <p className="rounded-2xl border border-dashed border-border p-6 text-sm text-muted-foreground">
              No operators near you offer {service.toLowerCase()} right now. Try another service or
              widen your window.
            </p>
          )}
          {matches.map((p) => (
            <ProviderCard
              key={p.id}
              provider={p}
              price={estimateMachinePrice(p, acres)}
              selected={p.id === selected}
              onSelect={() => setSelected(p.id)}
            />
          ))}

          {provider && (
            <div className="sticky bottom-4 rounded-2xl border border-border bg-card p-5 shadow-lift">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">
                    {service} · {acres} acres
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
                  <dt>Total</dt>
                  <dd>{formatKES(price)}</dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={submit}
                className="mt-4 w-full rounded-xl bg-field px-5 py-3 font-semibold text-primary-foreground shadow-lift"
              >
                Send request to {provider.name.split(" ")[0]}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
