import { Calendar, MapPin, Pencil, Trash2 } from "lucide-react";
import { formatDate, JOB_TYPE_LABEL } from "../utils/formatters";

export default function ApplicationCard({ application, onEdit, onDelete, dragHandleProps }) {
  return (
    <div
      {...dragHandleProps}
      className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 group hover:border-[var(--color-accent)] transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-sm truncate">{application.company}</p>
          <p className="text-xs text-[var(--color-ink-soft)] truncate">{application.role}</p>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => onEdit(application)}
            aria-label={`Edit ${application.company} application`}
            className="p-1 rounded-md hover:bg-[var(--color-bg)]"
          >
            <Pencil className="h-3.5 w-3.5 text-[var(--color-ink-soft)]" />
          </button>
          <button
            onClick={() => onDelete(application)}
            aria-label={`Delete ${application.company} application`}
            className="p-1 rounded-md hover:bg-[var(--color-bg)]"
          >
            <Trash2 className="h-3.5 w-3.5 text-[var(--color-stage-rejected)]" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-mono text-[var(--color-ink-faint)]">
        <span className="rounded bg-[var(--color-bg)] px-1.5 py-0.5">{JOB_TYPE_LABEL[application.job_type]}</span>
        {application.location && (
          <span className="flex items-center gap-0.5">
            <MapPin className="h-3 w-3" /> {application.location}
          </span>
        )}
      </div>

      {(application.follow_up_date || application.deadline) && (
        <div className="mt-2 flex items-center gap-1 text-[11px] text-[var(--color-ink-soft)]">
          <Calendar className="h-3 w-3" />
          {application.deadline
            ? `Deadline ${formatDate(application.deadline)}`
            : `Follow up ${formatDate(application.follow_up_date)}`}
        </div>
      )}
    </div>
  );
}
