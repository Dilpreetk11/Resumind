const ScoreCircle = ({ score = 0 }: { score: number }) => {
  const radius = 40;
  const stroke = 7;
  const normalizedRadius = radius - stroke / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const progress = Math.min(score, 100) / 100;
  const strokeDashoffset = circumference * (1 - progress);

  const gradientId = `scoreGrad-${score}`;

  const color =
    score >= 70
      ? { start: "#4ade80", end: "#22c55e" }
      : score >= 50
      ? { start: "#fbbf24", end: "#f59e0b" }
      : { start: "#f87171", end: "#ef4444" };

  return (
    <div className="relative w-[90px] h-[90px]">
      <svg
        height="100%"
        width="100%"
        viewBox="0 0 100 100"
        className="transform -rotate-90"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={color.start} />
            <stop offset="100%" stopColor={color.end} />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle
          cx="50"
          cy="50"
          r={normalizedRadius}
          stroke="#1e293b"
          strokeWidth={stroke}
          fill="transparent"
        />
        {/* Progress */}
        <circle
          cx="50"
          cy="50"
          r={normalizedRadius}
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-white font-bold text-sm leading-none">{score}</span>
        <span className="text-slate-500 text-[9px] font-medium">/100</span>
      </div>
    </div>
  );
};

export default ScoreCircle;
