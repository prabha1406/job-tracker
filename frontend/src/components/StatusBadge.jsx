import { STAGE_LABEL } from "../utils/formatters";

const DOT_CLASS = {
  wishlist: "bg-[var(--color-stage-wishlist)]",
  applied: "bg-[var(--color-stage-applied)]",
  interview: "bg-[var(--color-stage-interview)]",
  offer: "bg-[var(--color-stage-offer)]",
  accepted: "bg-[var(--color-stage-accepted)]",
  rejected: "bg-[var(--color-stage-rejected)]",
  withdrawn: "bg-[var(--color-stage-withdrawn)]",
};

const TEXT_CLASS = {
  wishlist: "text-[var(--color-stage-wishlist)]",
  applied: "text-[var(--color-stage-applied)]",
  interview: "text-[var(--color-stage-interview)]",
  offer: "text-[var(--color-stage-offer)]",
  accepted: "text-[var(--color-stage-accepted)]",
  rejected: "text-[var(--color-stage-rejected)]",
  withdrawn: "text-[var(--color-stage-withdrawn)]",
};

const BG_CLASS = {
  wishlist: "bg-[var(--color-stage-wishlist-soft)]",
  applied: "bg-[var(--color-stage-applied-soft)]",
  interview: "bg-[var(--color-stage-interview-soft)]",
  offer: "bg-[var(--color-stage-offer-soft)]",
  accepted: "bg-[var(--color-stage-accepted-soft)]",
  rejected: "bg-[var(--color-stage-rejected-soft)]",
  withdrawn: "bg-[var(--color-stage-withdrawn-soft)]",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium font-mono ${BG_CLASS[status]} ${TEXT_CLASS[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASS[status]}`} />
      {STAGE_LABEL[status]}
    </span>
  );
}

export { DOT_CLASS, TEXT_CLASS, BG_CLASS };
