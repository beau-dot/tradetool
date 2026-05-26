import { useState } from "react";
import { Link } from "react-router";
import { trpc } from "@/providers/trpc";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");

  const loginMut = trpc.localAuth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("tradetool_auth_token", data.token);
      window.location.href = "/";
    },
    onError: (err) => setError(err.message),
  });

  const registerMut = trpc.localAuth.register.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("tradetool_auth_token", data.token);
      window.location.href = "/";
    },
    onError: (err) => setError(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (mode === "login") {
      loginMut.mutate({ email, password });
    } else {
      registerMut.mutate({ email, password, name: name || undefined });
    }
  };

  const isSubmitting = loginMut.isPending || registerMut.isPending;

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-6 grid-bg" style={{ backgroundColor: 'var(--bg-base)' }}>
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] mb-8 transition-colors duration-200 hover:text-[#00f0ff]"
          style={{ color: 'var(--text-muted)' }}
        >
          <ArrowLeft size={14} />
          Back to Home
        </Link>

        <div className="mb-8">
          <div className="font-mono text-sm font-bold tracking-[0.15em] mb-6">
            <span className="text-white">TRADE</span>
            <span style={{ color: 'var(--accent-primary)' }}>TOOL</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tighter mb-2" style={{ color: 'var(--text-primary)' }}>
            {mode === "login" ? "Welcome back." : "Create your account."}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {mode === "login"
              ? "Sign in to access your indicators and dashboard."
              : "Get started with free indicators. Upgrade anytime."}
          </p>
        </div>

        <div
          className="rounded-lg p-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {/* Toggle */}
          <div className="flex mb-6 rounded-md overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}>
            <button
              onClick={() => { setMode("login"); setError(""); }}
              className="flex-1 py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition-all duration-200"
              style={{
                backgroundColor: mode === "login" ? 'var(--bg-surface-hover)' : 'transparent',
                color: mode === "login" ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: mode === "login" ? '2px solid var(--accent-primary)' : '2px solid transparent',
              }}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode("register"); setError(""); }}
              className="flex-1 py-2 font-mono text-[11px] uppercase tracking-[0.08em] transition-all duration-200"
              style={{
                backgroundColor: mode === "register" ? 'var(--bg-surface-hover)' : 'transparent',
                color: mode === "register" ? 'var(--text-primary)' : 'var(--text-muted)',
                borderBottom: mode === "register" ? '2px solid var(--accent-primary)' : '2px solid transparent',
              }}
            >
              Get Started
            </button>
          </div>

          {error && (
            <div className="mb-4 px-3 py-2 rounded font-mono text-[11px]" style={{ backgroundColor: 'rgba(255,0,60,0.1)', color: '#ff003c', border: '1px solid rgba(255,0,60,0.2)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.1em] mb-1.5" style={{ color: 'var(--text-muted)' }}>
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-2.5 rounded-md text-sm outline-none transition-all duration-200 focus:border-[#00f0ff]"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            )}

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.1em] mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-3 py-2.5 rounded-md text-sm outline-none transition-all duration-200 focus:border-[#00f0ff]"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.1em] mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  required
                  minLength={6}
                  className="w-full px-3 py-2.5 pr-10 rounded-md text-sm outline-none transition-all duration-200 focus:border-[#00f0ff]"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'var(--text-primary)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-md font-mono text-xs uppercase tracking-[0.08em] font-bold transition-all duration-200 hover:glow-cyan disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: '#0a0a0a',
              }}
            >
              {isSubmitting ? "..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
          By signing up, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
