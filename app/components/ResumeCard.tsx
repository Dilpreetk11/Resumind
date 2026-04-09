import { Link } from "react-router";
import ScoreCircle from "~/components/ScoreCircle";
import { useEffect, useState } from "react";
import { usePuterStore } from "~/lib/puter";

const ResumeCard = ({
  resume: { id, companyName, jobTitle, feedback, imagePath },
}: {
  resume: Resume;
}) => {
  const { fs } = usePuterStore();
  const [resumeUrl, setResumeUrl] = useState("");

  useEffect(() => {
    const loadResume = async () => {
      const blob = await fs.read(imagePath);
      if (!blob) return;
      setResumeUrl(URL.createObjectURL(blob));
    };
    loadResume();
  }, [imagePath]);

  const overallScore = feedback?.overallScore ?? 0;
  const scoreColor =
    overallScore >= 70
      ? "text-emerald-400"
      : overallScore >= 50
      ? "text-amber-400"
      : "text-rose-400";

  return (
    <Link
      to={`/resume/${id}`}
      className="resume-card animate-in fade-in duration-700 group"
    >
      {/* Header */}
      <div className="resume-card-header">
        <div className="flex flex-col gap-1 flex-1 min-w-0">
          {companyName && (
            <h2 className="!text-slate-100 !text-xl font-bold truncate">
              {companyName}
            </h2>
          )}
          {jobTitle && (
            <p className="text-sm text-slate-400 font-medium truncate flex items-center gap-1.5">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-violet-500"></span>
              {jobTitle}
            </p>
          )}
          {!companyName && !jobTitle && (
            <h2 className="!text-slate-100 !text-xl font-bold">Resume</h2>
          )}
          {/* Score label */}
          <span className={`text-xs font-semibold mt-1 ${scoreColor}`}>
            Match Score: {overallScore}/100
          </span>
        </div>
        <div className="flex-shrink-0">
          <ScoreCircle score={overallScore} />
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-violet-800/40 via-slate-600/30 to-transparent" />

      {/* Resume preview */}
      {resumeUrl ? (
        <div className="flex-1 overflow-hidden rounded-xl border border-slate-700/60 group-hover:border-violet-700/50 transition-all duration-300">
          <img
            src={resumeUrl}
            alt="resume preview"
            className="w-full h-full object-cover object-top opacity-90 group-hover:opacity-100 transition-opacity duration-300"
          />
        </div>
      ) : (
        <div className="flex-1 rounded-xl border border-slate-800 bg-slate-900/50 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 text-slate-600">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            <span className="text-xs">Loading preview…</span>
          </div>
        </div>
      )}

      {/* Footer CTA */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">Click to view full report</span>
        <span className="text-xs text-violet-400 font-semibold group-hover:translate-x-1 transition-transform duration-200">
          View →
        </span>
      </div>
    </Link>
  );
};
export default ResumeCard;
