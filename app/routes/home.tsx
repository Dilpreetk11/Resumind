import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import { usePuterStore } from "~/lib/puter";
import { Link, useNavigate } from "react-router";
import { useEffect, useState } from "react";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Resumind — AI Resume Dashboard" },
    { name: "description", content: "Track your resume submissions and AI-powered feedback." },
  ];
}

export default function Home() {
  const { auth, kv } = usePuterStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  useEffect(() => {
    if (!auth.isAuthenticated) navigate("/auth?next=/");
  }, [auth.isAuthenticated]);

  useEffect(() => {
    const loadResumes = async () => {
      setLoadingResumes(true);
      const list = (await kv.list("resume:*", true)) as KVItem[];
      const parsed = list?.map((r) => JSON.parse(r.value) as Resume) || [];
      setResumes(parsed);
      setLoadingResumes(false);
    };
    loadResumes();
  }, []);

  return (
    <main
      className="!pt-0 min-h-screen"
      style={{
        background: "radial-gradient(ellipse 100% 40% at 50% 0%, rgba(109,40,217,0.12) 0%, #060912 60%)",
      }}
    >
      {/* Top ambient glow */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[200px] opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(ellipse, #7c3aed 0%, transparent 70%)", filter: "blur(80px)" }}
      />

      <div className="pt-6 px-6">
        <Navbar />
      </div>

      <section className="main-section">
        {/* Page heading */}
        <div className="page-heading">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-violet-400 bg-violet-900/20 border border-violet-700/30 px-4 py-1.5 rounded-full mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse"></span>
            AI-Powered Dashboard
          </div>
          <h1>Track Applications &amp; Resume Ratings</h1>
          <h2 className="!text-slate-400 !text-lg font-normal">
            {!loadingResumes && resumes.length === 0
              ? "No resumes yet. Upload your first to get recruiter-ready AI feedback."
              : "Review your submissions and check detailed AI-powered feedback."}
          </h2>
        </div>

        {/* Loading */}
        {loadingResumes && (
          <div className="flex flex-col items-center justify-center gap-4 py-20">
            <div className="w-12 h-12 rounded-full border-2 border-violet-700 border-t-violet-300 animate-spin" />
            <p className="text-sm text-slate-500">Loading your resumes…</p>
          </div>
        )}

        {/* Empty state */}
        {!loadingResumes && resumes.length === 0 && (
          <div
            className="flex flex-col items-center gap-6 p-12 rounded-2xl max-w-lg w-full text-center"
            style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(109,40,217,0.2)" }}
          >
            <div className="w-16 h-16 rounded-2xl bg-violet-900/40 border border-violet-700/30 flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="12" y1="11" x2="12" y2="17"/>
                <line x1="9" y1="14" x2="15" y2="14"/>
              </svg>
            </div>
            <div>
              <p className="text-slate-300 font-semibold text-lg">No resumes analysed yet</p>
              <p className="text-slate-500 text-sm mt-1">Upload a resume and get instant AI feedback tailored to your target job.</p>
            </div>
            <Link to="/upload" className="primary-button text-base px-8 py-3 w-fit">
              Upload Your First Resume
            </Link>
          </div>
        )}

        {/* Resume Grid */}
        {!loadingResumes && resumes.length > 0 && (
          <>
            <div className="flex items-center justify-between w-full max-w-[1850px]">
              <p className="text-sm text-slate-500">
                {resumes.length} resume{resumes.length !== 1 ? "s" : ""} analysed
              </p>
              <Link to="/upload" className="primary-button text-sm w-fit">
                + New Analysis
              </Link>
            </div>
            <div className="resumes-section">
              {resumes.map((resume) => (
                <ResumeCard key={resume.id} resume={resume} />
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
