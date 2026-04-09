import { usePuterStore } from "~/lib/puter";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";

export const meta = () => ([
  { title: "Resumind | Sign In" },
  { name: "description", content: "Sign in to access your AI resume analysis dashboard" },
]);

const Auth = () => {
  const { isLoading, auth } = usePuterStore();
  const location = useLocation();
  const next = location.search.split("next=")[1] || "/";
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.isAuthenticated) navigate(next);
  }, [auth.isAuthenticated, next]);

  return (
    <main
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(109,40,217,0.15) 0%, #060912 70%)",
      }}
    >
      {/* Glow orbs */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-20 pointer-events-none"
        style={{ background: "radial-gradient(ellipse, #7c3aed 0%, transparent 70%)", filter: "blur(60px)" }} />

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-2xl shadow-violet-900/50 animate-glow">
            <span className="text-white font-bold text-2xl">R</span>
          </div>
          <h1 className="text-3xl !text-4xl font-bold text-gradient">RESUMIND</h1>
          <p className="text-slate-500 text-sm text-center">
            AI-powered resume analysis for modern recruiters
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8 flex flex-col gap-6"
          style={{
            background: "rgba(15,23,42,0.8)",
            border: "1px solid rgba(109,40,217,0.25)",
            backdropFilter: "blur(20px)",
            boxShadow: "0 24px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)",
          }}
        >
          <div className="text-center">
            <h2 className="!text-2xl font-bold text-slate-100">Welcome Back</h2>
            <p className="text-slate-500 text-sm mt-1">
              Sign in with your Puter account to continue
            </p>
          </div>

          {/* Feature chips */}
          <div className="flex flex-wrap justify-center gap-2">
            {["ATS Scoring", "AI Feedback", "Skill Analysis", "Tone Review"].map((f) => (
              <span
                key={f}
                className="text-xs px-3 py-1 rounded-full text-violet-300"
                style={{ background: "rgba(109,40,217,0.12)", border: "1px solid rgba(109,40,217,0.25)" }}
              >
                {f}
              </span>
            ))}
          </div>

          <div className="flex justify-center">
            {isLoading ? (
              <button className="auth-button animate-pulse opacity-70" disabled>
                Signing you in…
              </button>
            ) : auth.isAuthenticated ? (
              <button className="auth-button" onClick={auth.signOut}>
                Sign Out
              </button>
            ) : (
              <button className="auth-button" onClick={auth.signIn}>
                Sign in with Puter
              </button>
            )}
          </div>

          <p className="text-center text-xs text-slate-600">
            By signing in you agree to Puter's terms of service.
            <br />No data is stored on our servers.
          </p>
        </div>
      </div>
    </main>
  );
};

export default Auth;
