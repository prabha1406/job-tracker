import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { Calendar, Clock, Plus } from "lucide-react";
import { fetchAnalyticsSummary } from "../api/analytics";
import { formatDate, daysUntil } from "../utils/formatters";
import PipelineBar from "../components/PipelineBar";
import StatusBadge from "../components/StatusBadge";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsSummary()
      .then(setSummary)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-8 text-sm text-[var(--color-ink-soft)]">Loading dashboard…</div>;
  }

  const countsByStatus = Object.fromEntries(
    (summary?.by_status || []).map((s) => [s.status, s.count])
  );

  return (
    <div className="p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display font-semibold text-2xl">Dashboard</h1>
          <p className="text-sm text-[var(--color-ink-soft)] mt-1">
            {summary.total_applications} application{summary.total_applications !== 1 ? "s" : ""} tracked
            {summary.total_applications > 0 && ` · ${summary.response_rate}% moved past "applied"`}
          </p>
        </div>
        <Link to="/applications" className="btn-primary flex items-center gap-1.5">
          <Plus className="h-4 w-4" /> Add application
        </Link>
      </div>

      <PipelineBar countsByStatus={countsByStatus} />

      <div className="grid grid-cols-2 gap-5 mt-6">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <h2 className="font-display font-semibold text-sm mb-4">Applications submitted per week</h2>
          {summary.applications_per_week.length === 0 ? (
            <EmptyTrend />
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={summary.applications_per_week}>
                <CartesianGrid vertical={false} stroke="var(--color-border)" />
                <XAxis
                  dataKey="week"
                  tickFormatter={(w) => w.split("-W")[1]}
                  tick={{ fontSize: 11, fontFamily: "var(--font-mono)", fill: "var(--color-ink-faint)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--color-ink-faint)" }} axisLine={false} tickLine={false} width={24} />
                <Tooltip
                  labelFormatter={(w) => `Week ${w}`}
                  contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid var(--color-border)" }}
                />
                <Bar dataKey="count" fill="var(--color-accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 space-y-5">
          <div>
            <h2 className="font-display font-semibold text-sm mb-3 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Upcoming follow-ups
            </h2>
            <UpcomingList items={summary.upcoming_follow_ups} dateField="follow_up_date" emptyText="No follow-ups in the next two weeks." />
          </div>
          <div>
            <h2 className="font-display font-semibold text-sm mb-3 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Upcoming deadlines
            </h2>
            <UpcomingList items={summary.upcoming_deadlines} dateField="deadline" emptyText="No deadlines in the next two weeks." />
          </div>
        </div>
      </div>
    </div>
  );
}

function UpcomingList({ items, dateField, emptyText }) {
  if (items.length === 0) {
    return <p className="text-sm text-[var(--color-ink-faint)]">{emptyText}</p>;
  }
  return (
    <ul className="space-y-2.5">
      {items.map((item) => {
        const d = daysUntil(item[dateField]);
        return (
          <li key={item.id} className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{item.company}</p>
              <p className="text-xs text-[var(--color-ink-soft)] truncate">{item.role}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <StatusBadge status={item.status} />
              <span className="text-xs font-mono text-[var(--color-ink-faint)] whitespace-nowrap">
                {d === 0 ? "Today" : d === 1 ? "Tomorrow" : `in ${d}d`}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function EmptyTrend() {
  return (
    <div className="h-[180px] flex items-center justify-center text-sm text-[var(--color-ink-faint)] text-center px-4">
      Mark applications as "Applied" with a date to see your weekly trend here.
    </div>
  );
}
