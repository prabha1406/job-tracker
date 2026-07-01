import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { STAGES, JOB_TYPE_LABEL } from "../utils/formatters";

const EMPTY = {
  company: "",
  role: "",
  job_url: "",
  location: "",
  job_type: "full_time",
  status: "wishlist",
  salary_min: "",
  salary_max: "",
  applied_date: "",
  follow_up_date: "",
  deadline: "",
  resume_version: "",
  notes: "",
};

export default function ApplicationForm({ initial, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initial) {
      setForm({
        ...EMPTY,
        ...initial,
        salary_min: initial.salary_min ?? "",
        salary_max: initial.salary_max ?? "",
        applied_date: initial.applied_date ?? "",
        follow_up_date: initial.follow_up_date ?? "",
        deadline: initial.deadline ?? "",
      });
    } else {
      setForm(EMPTY);
    }
  }, [initial]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        salary_min: form.salary_min === "" ? null : Number(form.salary_min),
        salary_max: form.salary_max === "" ? null : Number(form.salary_max),
        applied_date: form.applied_date || null,
        follow_up_date: form.follow_up_date || null,
        deadline: form.deadline || null,
        job_url: form.job_url || null,
        location: form.location || null,
        resume_version: form.resume_version || null,
        notes: form.notes || null,
      };
      await onSubmit(payload);
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--color-surface)] shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] sticky top-0 bg-[var(--color-surface)]">
          <h2 className="font-display font-semibold text-lg">
            {initial ? "Edit application" : "Add application"}
          </h2>
          <button onClick={onClose} aria-label="Close" className="p-1 rounded-md hover:bg-[var(--color-bg)]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {error && (
            <p className="text-sm text-[var(--color-stage-rejected)] bg-[var(--color-stage-rejected-soft)] rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Company" required>
              <input
                className="input"
                value={form.company}
                onChange={(e) => update("company", e.target.value)}
                placeholder="Zoho Corporation"
              />
            </Field>
            <Field label="Role" required>
              <input
                className="input"
                value={form.role}
                onChange={(e) => update("role", e.target.value)}
                placeholder="Backend Engineer — Fresher"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Status">
              <select className="input" value={form.status} onChange={(e) => update("status", e.target.value)}>
                {STAGES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Job type">
              <select className="input" value={form.job_type} onChange={(e) => update("job_type", e.target.value)}>
                {Object.entries(JOB_TYPE_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Location">
              <input className="input" value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Chennai, India" />
            </Field>
            <Field label="Job posting link">
              <input className="input" value={form.job_url} onChange={(e) => update("job_url", e.target.value)} placeholder="https://..." />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Salary min (₹/yr)">
              <input type="number" className="input" value={form.salary_min} onChange={(e) => update("salary_min", e.target.value)} placeholder="400000" />
            </Field>
            <Field label="Salary max (₹/yr)">
              <input type="number" className="input" value={form.salary_max} onChange={(e) => update("salary_max", e.target.value)} placeholder="600000" />
            </Field>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Field label="Applied on">
              <input type="date" className="input" value={form.applied_date} onChange={(e) => update("applied_date", e.target.value)} />
            </Field>
            <Field label="Follow up on">
              <input type="date" className="input" value={form.follow_up_date} onChange={(e) => update("follow_up_date", e.target.value)} />
            </Field>
            <Field label="Deadline">
              <input type="date" className="input" value={form.deadline} onChange={(e) => update("deadline", e.target.value)} />
            </Field>
          </div>

          <Field label="Resume version used">
            <input className="input" value={form.resume_version} onChange={(e) => update("resume_version", e.target.value)} placeholder="resume_backend_v3.pdf" />
          </Field>

          <Field label="Notes">
            <textarea
              className="input min-h-[88px] resize-none"
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Referral from..., interview round details, recruiter contact, etc."
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving…" : initial ? "Save changes" : "Add application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-[var(--color-ink-soft)] mb-1">
        {label} {required && <span className="text-[var(--color-stage-rejected)]">*</span>}
      </span>
      {children}
    </label>
  );
}
