import { createFileRoute } from "@tanstack/react-router";
import { TrendingDown, TrendingUp } from "lucide-react";
import { MARKET_PRICES, formatKES } from "@/lib/agrilink-data";

export const Route = createFileRoute("/market")({
  head: () => ({
    meta: [
      { title: "Market prices vs broker offers — AgriLink" },
      {
        name: "description",
        content:
          "Compare today's wholesale market prices with typical farm-gate broker offers for maize, tomatoes, potatoes, beans, onions and green grams.",
      },
      { property: "og:title", content: "Market prices vs broker offers — AgriLink" },
      {
        property: "og:description",
        content: "Know what your crop is worth before anyone quotes you at the farm gate.",
      },
    ],
  }),
  component: Market,
});

function Market() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Market price transparency</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Indicative wholesale prices against what brokers typically offer at the farm gate. Know
          the gap before you agree to anything.
        </p>
      </header>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left">
            <tr>
              <th className="px-4 py-3 font-semibold">Crop</th>
              <th className="px-4 py-3 font-semibold">Unit</th>
              <th className="px-4 py-3 text-right font-semibold">Market</th>
              <th className="px-4 py-3 text-right font-semibold">Typical broker</th>
              <th className="px-4 py-3 text-right font-semibold">You lose</th>
              <th className="px-4 py-3 text-right font-semibold">7-day</th>
            </tr>
          </thead>
          <tbody>
            {MARKET_PRICES.map((p) => {
              const gap = p.marketPrice - p.brokerOffer;
              const pct = Math.round((gap / p.marketPrice) * 100);
              const up = p.trend >= 0;
              return (
                <tr key={p.crop} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{p.crop}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.unit}</td>
                  <td className="px-4 py-3 text-right">{formatKES(p.marketPrice)}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground">
                    {formatKES(p.brokerOffer)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-destructive">
                    {formatKES(gap)} ({pct}%)
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={
                        up
                          ? "inline-flex items-center gap-1 text-success"
                          : "inline-flex items-center gap-1 text-destructive"
                      }
                    >
                      {up ? (
                        <TrendingUp className="size-4" />
                      ) : (
                        <TrendingDown className="size-4" />
                      )}
                      {Math.abs(p.trend).toFixed(1)}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Sample figures for demonstration. Production pulls from public agricultural market data and
        partner cooperatives, refreshed daily.
      </p>
    </div>
  );
}
