import { createFileRoute, Link } from "@tanstack/react-router";
import { Tractor, Truck, LineChart, ShieldCheck, Radar, Wallet } from "lucide-react";
import heroImage from "@/assets/hero-farm.jpg";
import { MARKET_PRICES, formatKES } from "@/lib/agrilink-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AgriLink — Book tractors & produce transport on demand" },
      {
        name: "description",
        content:
          "AgriLink connects farmers directly to nearby tractor operators and produce transporters with upfront pricing, live tracking and real market prices — no brokers.",
      },
      { property: "og:title", content: "AgriLink — Farm services without the broker" },
      {
        property: "og:description",
        content:
          "On-demand tractors, harvesters and transport for smallholder farmers, with transparent pricing and live job tracking.",
      },
    ],
  }),
  component: Index,
});

const FEATURES = [
  {
    icon: Radar,
    title: "Geo-matched providers",
    body: "Radius search surfaces verified operators and transporters near your farm, ranked by distance, rating and price.",
  },
  {
    icon: Wallet,
    title: "Upfront, transparent pricing",
    body: "Acreage × rate or distance × load — priced before you book, with the platform fee shown in the open.",
  },
  {
    icon: ShieldCheck,
    title: "Trust you can check",
    body: "Verification badges, reliability scores and two-way ratings replace word-of-mouth and broker gatekeeping.",
  },
  {
    icon: LineChart,
    title: "Market price transparency",
    body: "See what your crop is actually worth today versus what brokers typically offer at the farm gate.",
  },
];

function Index() {
  const worstGap = MARKET_PRICES.reduce((a, b) =>
    b.marketPrice - b.brokerOffer > a.marketPrice - a.brokerOffer ? b : a,
  );

  return (
    <div className="space-y-20">
      <section className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
            Uber for tractors · East Africa
          </span>
          <h1 className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Machinery and transport, straight to your farm.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Book a tractor for the weekend, move your harvest to market, and know the real price
            before anyone quotes you. AgriLink cuts the broker out of both sides of the deal.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/request/machine"
              className="inline-flex items-center gap-2 rounded-xl bg-field px-5 py-3 font-semibold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5"
            >
              <Tractor className="size-5" /> Request a tractor
            </Link>
            <Link
              to="/request/transport"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 font-semibold shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <Truck className="size-5" /> Move produce
            </Link>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
            {[
              ["6", "verified providers nearby"],
              ["25 min", "median arrival time"],
              ["6%", "flat platform fee"],
            ].map(([v, l]) => (
              <div key={l}>
                <dt className="font-display text-2xl font-bold">{v}</dt>
                <dd className="text-xs text-muted-foreground">{l}</dd>
              </div>
            ))}
          </dl>
        </div>

        <img
          src={heroImage}
          width={1600}
          height={1104}
          alt="Farmer with a smartphone watching a tractor plough his field at golden hour"
          className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
        />
      </section>

      <section>
        <h2 className="text-3xl font-bold">Built against the two things that keep yields poor</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Late ploughing because no machine was available, and a harvest sold at whatever the broker
          with the only lorry decides to pay.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl bg-field p-8 text-primary-foreground shadow-lift sm:p-12">
        <h2 className="text-3xl font-bold">The broker gap, in numbers</h2>
        <p className="mt-3 max-w-2xl opacity-90">
          Today a {worstGap.crop.toLowerCase()} grower is typically offered{" "}
          {formatKES(worstGap.brokerOffer)} per {worstGap.unit} at the farm gate, while the same
          load fetches {formatKES(worstGap.marketPrice)} at the wholesale market.
        </p>
        <Link
          to="/market"
          className="mt-6 inline-flex rounded-xl bg-harvest px-5 py-3 font-semibold text-accent-foreground shadow-lift"
        >
          Open the price dashboard
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["1. Tell us the job", "Service, acreage or load, location and date window."],
          ["2. Pick a provider", "Compare nearby operators on price, ETA and rating."],
          ["3. Track and rate", "Follow every status change, then rate each other."],
        ].map(([t, b]) => (
          <div key={t} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{b}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
