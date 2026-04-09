import React from "react";

interface Suggestion {
  type: "good" | "improve";
  tip: string;
}

interface ATSProps {
  score: number;
  suggestions: Suggestion[];
}

const ATS: React.FC<ATSProps> = ({ score, suggestions }) => {
  const isGood = score > 69;
  const isMid  = score > 49;

  const accentColor = isGood ? "#4ade80" : isMid ? "#fbbf24" : "#f87171";
  const bgColor     = isGood ? "rgba(74,222,128,0.06)" : isMid ? "rgba(251,191,36,0.06)" : "rgba(248,113,113,0.06)";
  const borderColor = isGood ? "rgba(74,222,128,0.2)"  : isMid ? "rgba(251,191,36,0.2)"  : "rgba(248,113,113,0.2)";

  const subtitle = isGood ? "ATS Optimised ✓" : isMid ? "Good Start — Refine Further" : "Needs Improvement";

  const goodTips    = suggestions.filter((s) => s.type === "good");
  const improveTips = suggestions.filter((s) => s.type === "improve");

  return (
    <div
      className="rounded-2xl overflow-hidden border"
      style={{ background: "#0d1526", borderColor }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-5 border-b"
        style={{ background: bgColor, borderColor }}
      >
        <div className="flex flex-col gap-0.5">
          <h2 className="text-lg font-bold text-slate-100">
            ATS Compatibility Score
          </h2>
          <p className="text-sm font-medium" style={{ color: accentColor }}>
            {subtitle}
          </p>
        </div>
        {/* Big score pill */}
        <div
          className="flex flex-col items-center justify-center w-20 h-20 rounded-full border-4 font-bold text-2xl"
          style={{ borderColor: accentColor, color: accentColor, background: `${accentColor}12` }}
        >
          {score}
          <span className="text-[10px] font-normal text-slate-500">/100</span>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 py-5 flex flex-col gap-5">
        <p className="text-sm text-slate-400 leading-relaxed">
          This score reflects how well your resume is likely to pass Applicant Tracking Systems used by top recruiters.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Good tips */}
          {goodTips.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-1">
                ✓ What's working
              </p>
              {goodTips.map((s, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 p-3 rounded-xl text-sm text-emerald-300"
                  style={{ background: "rgba(74,222,128,0.07)", border: "1px solid rgba(74,222,128,0.15)" }}
                >
                  <span className="mt-0.5 flex-shrink-0">✓</span>
                  <span>{s.tip}</span>
                </div>
              ))}
            </div>
          )}

          {/* Improve tips */}
          {improveTips.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-400 mb-1">
                ⚡ Improvements
              </p>
              {improveTips.map((s, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 p-3 rounded-xl text-sm text-amber-300"
                  style={{ background: "rgba(251,191,36,0.07)", border: "1px solid rgba(251,191,36,0.15)" }}
                >
                  <span className="mt-0.5 flex-shrink-0">⚡</span>
                  <span>{s.tip}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-xs text-slate-600 italic border-t border-slate-800 pt-4">
          Keep refining your resume to improve your chances of passing ATS filters and reaching the recruiter's desk.
        </p>
      </div>
    </div>
  );
};

export default ATS;
