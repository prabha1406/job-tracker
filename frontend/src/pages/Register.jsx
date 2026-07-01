import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GitBranch } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password should be at least 8 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await register({ fullName, email, password });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.detail || "Couldn't create your account. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <GitBranch className="h-6 w-6 text-[var(--color-accent)]" strokeWidth={2.2} />
          <span className="font-display font-semibold text-xl tracking-tight">Pipeline</span>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <h1 className="font-display font-semibold text-lg mb-1">Create your account</h1>
          <p className="text-sm text-[var(--color-ink-soft)] mb-5">
            Track every application from wishlist to offer.
          </p>

          {error && (
            <p className="mb-4 text-sm text-[var(--color-stage-rejected)] bg-[var(--color-stage-rejected-soft)] rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="block text-xs font-medium text-[var(--color-ink-soft)] mb-1">Full name</span>
              <input
                required
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Prabha"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[var(--color-ink-soft)] mb-1">Email</span>
              <input
                type="email"
                required
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[var(--color-ink-soft)] mb-1">Password</span>
              <input
                type="password"
                required
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
              />
            </label>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[var(--color-ink-soft)] mt-5">
          Already have an account?{" "}
          <Link to="/login" className="text-[var(--color-accent)] font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
