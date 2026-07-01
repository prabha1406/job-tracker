import { ChevronRight } from "lucide-react";

const PIPELINE_FLOW = ["wishlist", "applied", "interview", "offer", "accepted"];

const STAGE_STYLE = {
  wishlist: { bar: "bg-[var(--color-stage-wishlist)]", soft: "bg-[var(--color-stage-wishlist-soft)]", text: "text-[var(--color-stage-wishlist)]" },
  applied: { bar: "bg-[var(--color-stage-applied)]", soft: "bg-[var(--color-stage-applied-soft)]", text: "text-[var(--color-stage-applied)]" },
  interview: { bar: "bg-[var(--color-stage-interview)]", soft: "bg-[var(--color-stage-interview-soft)]", text: "text-[var(--color-stage-interview)]" },
  offer: { bar: "bg-[var(--color-stage-offer)]", soft: "bg-[var(--color-stage-offer-soft)]", text: "text-[var(--color-stage-offer)]" },
  accepted: { bar: "bg-[var(--color-stage-accepted)]", soft: "bg-[var(--color-stage-accepted-soft)]", text: "text-[var(--color-stage-accepted)]" },
};

const STAGE_LABEL = {
  wishlist: "Wishlist",
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  accepted: "Accepted",
};

export default function PipelineBar({ countsByStatus }) {
  const counts = PIPELINE_FLOW.map((stage) => countsByStatus[stage] || 0);
  const max = Math.max(...counts, 1);

  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-semibold text-[15px]">Your pipeline run</h2>
        <span className="text-xs font-mono text-[var(--color-ink-faint)]">
          {PIPELINE_FLOW.map((s) => STAGE_LABEL[s]).join(" → ")}
        </span>
      </div>

      <div className="flex items-stretch gap-1.5">
        {PIPELINE_FLOW.map((stage, i) => {
          const count = counts[i];
          const style = STAGE_STYLE[stage];
          const heightPct = Math.max((count / max) * 100, count > 0 ? 18 : 6);

          return (
            <div key={stage} className="flex-1 flex items-center">
              <div className="flex-1">
                <div className={`relative h-20 rounded-lg ${style.soft} flex items-end overflow-hidden`}>
                  <div
                    className={`w-full ${style.bar} rounded-t-md transition-all`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className={`absolute top-2 left-0 right-0 text-center font-mono text-lg font-semibold ${style.text}`}>
                    {count}
                  </span>
                </div>
                <p className="mt-2 text-center text-xs font-medium text-[var(--color-ink-soft)]">
                  {STAGE_LABEL[stage]}
                </p>
              </div>
              {i < PIPELINE_FLOW.length - 1 && (
                <ChevronRight className="h-4 w-4 mx-1 mb-6 shrink-0 text-[var(--color-ink-faint)]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
