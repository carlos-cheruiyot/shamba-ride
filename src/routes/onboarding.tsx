import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Tractor, Truck, Sprout, Check } from "lucide-react";
import { toast } from "sonner";
import { useAgriLink } from "@/lib/agrilink-store";
import type { Role } from "@/lib/agrilink-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Choose your role — AgriLink" },
      {
        name: "description",
        content:
          "Register on AgriLink as a farmer, machine operator or transporter and get role-specific onboarding.",
      },
      { property: "og:title", content: "Choose your role — AgriLink" },
      {
        property: "og:description",
        content: "Role-based onboarding for farmers, machine operators and transporters.",
      },
    ],
  }),
  component: Onboarding,
});

const ROLES: { id: Role; title: string; body: string; icon: typeof Sprout }[] = [
  {
    id: "farmer",
    title: "Farmer",
    body: "Request machinery and transport, track jobs, check real market prices.",
    icon: Sprout,
  },
  {
    id: "operator",
    title: "Machine operator",
    body: "Receive nearby job requests for your tractor, plough or harvester.",
    icon: Tractor,
  },
  {
    id: "transporter",
    title: "Transporter",
    body: "Pick up produce runs from farms to markets and aggregation points.",
    icon: Truck,
  },
];

function Onboarding() {
  const { role, setRole, name, setName } = useAgriLink();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Set up your AgriLink profile</h1>
        <p className="mt-2 text-muted-foreground">
          Phone OTP verification runs at signup in production; this demo keeps your role and name on
          this device.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {ROLES.map((r) => {
          const active = r.id === role;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id)}
              className={cn(
                "rounded-2xl border p-5 text-left shadow-soft transition-all",
                active
                  ? "border-primary bg-secondary ring-2 ring-ring/40"
                  : "border-border bg-card hover:-translate-y-0.5",
              )}
            >
              <span className="flex items-center justify-between">
                <r.icon className="size-6 text-primary" />
                {active && <Check className="size-4 text-primary" />}
              </span>
              <h2 className="mt-3 font-semibold">{r.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <label htmlFor="name" className="text-sm font-medium">
          Display name
        </label>
        <input
          id="name"
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring/50"
          placeholder="e.g. Njeri Mwangi"
        />
        <button
          type="button"
          onClick={() => {
            toast.success(`Saved — you're set up as a ${role}.`);
            navigate({ to: role === "farmer" ? "/request/machine" : "/jobs" });
          }}
          className="mt-4 rounded-xl bg-field px-5 py-3 font-semibold text-primary-foreground shadow-lift"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
