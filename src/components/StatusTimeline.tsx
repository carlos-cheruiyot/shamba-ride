import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_FLOW, STATUS_LABEL, type JobStatus } from "@/lib/agrilink-data";

export function StatusTimeline({ status }: { status: JobStatus }) {
  const current = STATUS_FLOW.indexOf(status);
  return (
    <ol className="space-y-0">
      {STATUS_FLOW.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border text-xs font-semibold",
                  done && "border-success bg-success text-success-foreground",
                  active && "border-primary bg-primary text-primary-foreground",
                  !done && !active && "border-border bg-card text-muted-foreground",
                )}
              >
                {done ? <Check className="size-4" /> : i + 1}
              </span>
              {i < STATUS_FLOW.length - 1 && (
                <span className={cn("w-px flex-1 min-h-8", done ? "bg-success" : "bg-border")} />
              )}
            </div>
            <div className="pb-6">
              <p
                className={cn(
                  "text-sm font-medium",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {STATUS_LABEL[s]}
              </p>
              {active && (
                <p className="text-xs text-muted-foreground">Live — updates as the job moves</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
