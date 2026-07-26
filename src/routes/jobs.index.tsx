import { createFileRoute, Link } from "@tanstack/react-router";
import { Tractor, Truck, Inbox } from "lucide-react";
import { useAgriLink } from "@/lib/agrilink-store";
import { STATUS_LABEL, formatKES } from "@/lib/agrilink-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/jobs/")({
  head: () => ({
    meta: [
      { title: "Your jobs — AgriLink bookings & requests" },
      {
        name: "description",
        content:
          "Track every machinery and transport booking on AgriLink: requested, accepted, en route, in progress or completed.",
      },
      { property: "og:title", content: "Your jobs — AgriLink" },
      {
        property: "og:description",
        content: "All your farm machinery and produce transport bookings in one place.",
      },
    ],
  }),
  component: Jobs,
});

function Jobs() {
  const { jobs, role, hydrated } = useAgriLink();
  const isProvider = role !== "farmer";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">{isProvider ? "Job requests near you" : "Your jobs"}</h1>
        <p className="mt-2 text-muted-foreground">
          {isProvider
            ? "Accept a request, move it along as you work, and get rated at the end."
            : "Every booking, from request to completion."}
        </p>
      </header>

      {hydrated && jobs.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center">
          <Inbox className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 font-medium">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Send your first request and it will show up here.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/request/machine"
              className="rounded-xl bg-field px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lift"
            >
              Request machinery
            </Link>
            <Link
              to="/request/transport"
              className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold shadow-soft"
            >
              Request transport
            </Link>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {jobs.map((job) => {
          const Icon = job.kind === "machine" ? Tractor : Truck;
          return (
            <Link
              key={job.id}
              to="/jobs/$jobId"
              params={{ jobId: job.id }}
              className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{job.summary}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {isProvider ? job.farmerName : job.providerName} · {job.detail}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatKES(job.price)}</p>
                <span
                  className={cn(
                    "mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                    job.status === "completed"
                      ? "bg-success text-success-foreground"
                      : "bg-secondary text-secondary-foreground",
                  )}
                >
                  {STATUS_LABEL[job.status]}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
