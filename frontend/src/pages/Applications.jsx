import { useEffect, useState } from "react";
import { Plus, Search, Download, ExternalLink, Pencil, Trash2 } from "lucide-react";
import {
  listApplications,
  createApplication,
  updateApplication,
  deleteApplication,
  exportApplicationsCsv,
} from "../api/applications";
import { STAGES, formatDate, formatSalary } from "../utils/formatters";
import StatusBadge from "../components/StatusBadge";
import ApplicationForm from "../components/ApplicationForm";

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("updated_at");
  const [order, setOrder] = useState("desc");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => refresh(), 250); // debounce search typing
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, sortBy, order]);

  function refresh() {
    setLoading(true);
    listApplications({
      search: search || undefined,
      status: statusFilter || undefined,
      sort_by: sortBy,
      order,
    })
      .then(setApplications)
      .finally(() => setLoading(false));
  }

  async function handleCreateOrUpdate(payload) {
    if (editing) {
      const updated = await updateApplication(editing.id, payload);
      setApplications((prev) => prev.map((a) => (a.id === editing.id ? updated : a)));
    } else {
      const created = await createApplication(payload);
      setApplications((prev) => [created, ...prev]);
    }
    setShowForm(false);
    setEditing(null);
  }

  async function handleDelete(application) {
    if (!confirm(`Remove the ${application.role} application at ${application.company}?`)) return;
    await deleteApplication(application.id);
    setApplications((prev) => prev.filter((a) => a.id !== application.id));
  }

  function toggleSort(column) {
    if (sortBy === column) {
      setOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setOrder("desc");
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-display font-semibold text-2xl">All applications</h1>
          <p className="text-sm text-[var(--color-ink-soft)] mt-1">{applications.length} shown</p>
        </div>
        <div className="flex gap-2.5">
          <button onClick={exportApplicationsCsv} className="btn-secondary flex items-center gap-1.5">
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
            className="btn-primary flex items-center gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add application
          </button>
        </div>
      </div>

      <div className="flex gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-ink-faint)]" />
          <input
            className="input pl-9"
            placeholder="Search company, role, or location"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input max-w-[180px]" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STAGES.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] text-left text-xs text-[var(--color-ink-soft)]">
              <SortableHeader label="Company" column="company" sortBy={sortBy} order={order} onClick={toggleSort} />
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <SortableHeader label="Applied" column="applied_date" sortBy={sortBy} order={order} onClick={toggleSort} />
              <SortableHeader label="Deadline" column="deadline" sortBy={sortBy} order={order} onClick={toggleSort} />
              <th className="px-4 py-3 font-medium">Salary</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-[var(--color-ink-soft)]">Loading…</td></tr>
            ) : applications.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[var(--color-ink-faint)]">
                  No applications match yet. Add one, or widen your filters.
                </td>
              </tr>
            ) : (
              applications.map((app) => (
                <tr key={app.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-bg)] group">
                  <td className="px-4 py-3 font-medium">{app.company}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-soft)]">
                    <div className="flex items-center gap-1.5">
                      {app.role}
                      {app.job_url && (
                        <a href={app.job_url} target="_blank" rel="noreferrer" aria-label="Open job posting">
                          <ExternalLink className="h-3 w-3 text-[var(--color-ink-faint)]" />
                        </a>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={app.status} /></td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink-soft)]">{formatDate(app.applied_date)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink-soft)]">{formatDate(app.deadline)}</td>
                  <td className="px-4 py-3 font-mono text-xs text-[var(--color-ink-soft)]">{formatSalary(app.salary_min, app.salary_max)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setEditing(app); setShowForm(true); }}
                        aria-label={`Edit ${app.company} application`}
                        className="p-1.5 rounded-md hover:bg-[var(--color-surface)]"
                      >
                        <Pencil className="h-3.5 w-3.5 text-[var(--color-ink-soft)]" />
                      </button>
                      <button
                        onClick={() => handleDelete(app)}
                        aria-label={`Delete ${app.company} application`}
                        className="p-1.5 rounded-md hover:bg-[var(--color-surface)]"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-[var(--color-stage-rejected)]" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <ApplicationForm
          initial={editing}
          onClose={() => { setShowForm(false); setEditing(null); }}
          onSubmit={handleCreateOrUpdate}
        />
      )}
    </div>
  );
}

function SortableHeader({ label, column, sortBy, order, onClick }) {
  const active = sortBy === column;
  return (
    <th
      className="px-4 py-3 font-medium cursor-pointer select-none"
      onClick={() => onClick(column)}
    >
      {label}
      {active && <span className="ml-1 text-[var(--color-accent)]">{order === "asc" ? "↑" : "↓"}</span>}
    </th>
  );
}
