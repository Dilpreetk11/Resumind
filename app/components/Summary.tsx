import ScoreGauge from "~/components/ScoreGauge";

const CategoryRow = ({ title, score }: { title: string; score: number }) => {
  const pct = Math.min(score, 100);
  const barColor =
    score >= 70 ? "#4ade80" : score >= 50 ? "#fbbf24" : "#f87171";
  const textColor =
    score >= 70 ? "text-emerald-400" : score >= 50 ? "text-amber-400" : "text-rose-400";

  return (
    <div className="flex flex-col gap-1.5 px-5 py-3 border-t border-slate-800">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-300">{title}</span>
        <span className={`text-sm font-bold ${textColor}`}>{score}/100</span>
      </div>
      <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: barColor }}
        />
      </div>
    </div>
  );
};

const Summary = ({ feedback }: { feedback: Feedback }) => {
  return (
    <div className="rounded-2xl overflow-hidden border border-slate-700/60" style={{ background: "#0d1526" }}>
      {/* Header */}
      <div className="flex flex-row items-center gap-6 px-6 py-5 border-b border-slate-800">
        <ScoreGauge score={feedback.overallScore} />
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold text-slate-100">Overall Resume Score</h2>
          <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
            Calculated across tone, content, structure &amp; skill alignment.
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="inline-block w-2 h-2 rounded-full bg-violet-500"></span>
            <span className="text-xs text-slate-400">Powered by Claude AI</span>
          </div>
        </div>
      </div>

      {/* Score bars */}
      <CategoryRow title="Tone &amp; Style" score={feedback.toneAndStyle.score} />
      <CategoryRow title="Content"        score={feedback.content.score} />
      <CategoryRow title="Structure"      score={feedback.structure.score} />
      <CategoryRow title="Skills"         score={feedback.skills.score} />
    </div>
  );
};
export default Summary;
