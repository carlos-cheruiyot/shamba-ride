import { useState } from "react";
import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { Phone, MessageSquare, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { FieldMap } from "@/components/FieldMap";
import { StatusTimeline } from "@/components/StatusTimeline";
import { Stars } from "@/components/Stars";
import { useAgriLink } from "@/lib/agrilink-store";
import {
  PLATFORM_FEE_RATE,
  PROVIDERS,
  STATUS_FLOW,
  STATUS_LABEL,
  formatKES,
} from "@/lib/agrilink-data";

export const Route = createFileRoute("/jobs/$jobId")({
  head: () => ({
    meta: [
      { title: "Track your booking — AgriLink" },
      {
        name: "description",
        content:
          "Follow your AgriLink job in real time: accepted, en route, in progress, completed — then rate the provider.",
      },
      { property: "og:title", content: "Track your booking — AgriLink" },
      {
        property: "og:description",
        content: "Live status tracking and two-way ratings for farm machinery and transport jobs.",
      },
    ],
  }),
  component: JobDetail,
});

function JobDetail() {
  const { jobId } = useParams({ from: "/jobs/$jobId" });
  const { jobs, hydrated, advance, setStatus, rate, role } = useAgriLink();
  const job = jobs.find((j) => j.id === jobId);
  const [stars, setStars] = useState(5);
  const [review, setReview] = useState("");

  if (!hydrated) return <p className="text-muted-foreground">Loading job…</p>;

  if (!job) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-10 text-center">
        <p className="font-medium">This job isn't on this device.</p>
        <Link to="/jobs" className="mt-3 inline-block text-primary underline">
          Back to your jobs
        </Link>
      </div>
    );
  }

  const provider = PROVIDERS.find((p) => p.id === job.providerId);
  const idx = STATUS_FLOW.indexOf(job.status);
  const next = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
  const done = job.status === "completed";

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-6">
        <header>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
            {STATUS_LABEL[job.status]}
          </span>
          <h1 className="mt-3 text-3xl font-bold">{job.summary}</h1>
          <p className="mt-1 text-muted-foreground">
            {job.providerName} · {job.detail}
          </p>
        </header>

        {provider && (
          <FieldMap
            providers={[provider]}
            selectedId={provider.id}
            label={done ? "Job completed" : `Arriving in about ${job.etaMin} min`}
          />
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => toast.info("Call masking keeps both phone numbers private (phase 2).")}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold shadow-soft"
          >
            <Phone className="size-4" /> Call via AgriLink
          </button>
          <button
            type="button"
            onClick={() => toast.info("In-app chat arrives with the messaging release.")}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold shadow-soft"
          >
            <MessageSquare className="size-4" /> Message
          </button>
          {!done && (
            <button
              type="button"
              onClick={() => {
                setStatus(job.id, "cancelled");
                toast.error("Job cancelled and reported to support.");
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-destructive shadow-soft"
            >
              <ShieldAlert className="size-4" /> Report / cancel
            </button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="mb-4 text-lg font-semibold">Status</h2>
          <StatusTimeline status={job.status === "cancelled" ? "requested" : job.status} />
          {next && job.status !== "cancelled" && (
            <button
              type="button"
              onClick={() => {
                advance(job.id);
                toast.success(`Updated to “${STATUS_LABEL[next]}”`);
              }}
              className="w-full rounded-xl bg-field px-4 py-3 font-semibold text-primary-foreground shadow-lift"
            >
              {role === "farmer"
                ? `Simulate: ${STATUS_LABEL[next]}`
                : `Mark as ${STATUS_LABEL[next]}`}
            </button>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-semibold">Price breakdown</h2>
          <dl className="mt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Provider payout</dt>
              <dd>{formatKES(job.price - job.commission)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                Platform fee ({Math.round(PLATFORM_FEE_RATE * 100)}%)
              </dt>
              <dd>{formatKES(job.commission)}</dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <dt>Total</dt>
              <dd>{formatKES(job.price)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">
            In production this amount is held in M-Pesa escrow and released when both sides confirm
            completion.
          </p>
        </div>

        {done && (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-semibold">
              {job.rating ? "Your rating" : `Rate ${job.providerName}`}
            </h2>
            {job.rating ? (
              <div className="mt-3">
                <Stars value={job.rating} size="lg" />
                {job.review && <p className="mt-2 text-sm text-muted-foreground">{job.review}</p>}
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <Stars value={stars} onChange={setStars} size="lg" />
                <textarea
                  value={review}
                  maxLength={400}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder="Was the machine on time? Was the price honoured?"
                  className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring/50"
                  rows={3}
                />
                <button
                  type="button"
                  onClick={() => {
                    rate(job.id, stars, review.trim());
                    toast.success("Thanks — your rating helps other farmers.");
                  }}
                  className="rounded-xl bg-field px-5 py-3 font-semibold text-primary-foreground shadow-lift"
                >
                  Submit rating
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
