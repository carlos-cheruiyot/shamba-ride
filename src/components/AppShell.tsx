import { Link } from "@tanstack/react-router";
import { Sprout } from "lucide-react";
import type { ReactNode } from "react";
import { useAgriLink } from "@/lib/agrilink-store";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/request/machine", label: "Machines" },
  { to: "/request/transport", label: "Transport" },
  { to: "/jobs", label: "Jobs" },
  { to: "/market", label: "Market prices" },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { role, hydrated } = useAgriLink();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex size-9 items-center justify-center rounded-xl bg-field text-primary-foreground">
              <Sprout className="size-5" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">AgriLink</span>
          </Link>

          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            to="/onboarding"
            className="ml-auto rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold capitalize shadow-soft md:ml-0"
          >
            {hydrated ? role : "\u00a0"}
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto border-t border-border/70 px-3 py-2 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-muted-foreground"
              activeProps={{ className: "bg-secondary text-foreground font-medium" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

      <footer className="border-t border-border/70 py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">AgriLink — farm services without the broker.</p>
          <p>
            Demo build: matching, pricing and tracking run on sample data. M-Pesa escrow and SMS/USSD
            fallback are planned for phase 2.
          </p>
        </div>
      </footer>
    </div>
  );
}
