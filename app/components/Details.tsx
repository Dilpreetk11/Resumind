import { cn } from "~/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
} from "./Accordion";

const ScorePill = ({ score }: { score: number }) => {
  const isGood = score > 69;
  const isMid  = score > 39;
  const color  = isGood ? "#4ade80" : isMid ? "#fbbf24" : "#f87171";
  return (
    <span
      className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
      style={{ background: `${color}18`, color, border: `1px solid ${color}33` }}
    >
      {score}/100
    </span>
  );
};

const CategoryHeader = ({
  title,
  categoryScore,
}: {
  title: string;
  categoryScore: number;
}) => {
  return (
    <div className="flex flex-row gap-3 items-center py-1">
      <p className="text-base font-semibold text-slate-200">{title}</p>
      <ScorePill score={categoryScore} />
    </div>
  );
};

const TipCard = ({
  tip,
  explanation,
  type,
}: {
  tip: string;
  explanation: string;
  type: "good" | "improve";
}) => {
  const isGood = type === "good";
  const color  = isGood ? "#4ade80" : "#fbbf24";
  const icon   = isGood ? "✓" : "⚡";

  return (
    <div
      className="flex flex-col gap-2 rounded-xl p-4"
      style={{
        background: `${color}08`,
        border: `1px solid ${color}22`,
      }}
    >
      <div className="flex items-start gap-2">
        <span className="text-sm flex-shrink-0 mt-0.5" style={{ color }}>
          {icon}
        </span>
        <p className="text-sm font-semibold text-slate-200">{tip}</p>
      </div>
      <p className="text-sm text-slate-400 leading-relaxed pl-5">{explanation}</p>
    </div>
  );
};

const CategoryContent = ({
  tips,
}: {
  tips: { type: "good" | "improve"; tip: string; explanation: string }[];
}) => {
  return (
    <div className="flex flex-col gap-3 pb-2">
      {/* Quick summary chips */}
      <div className="flex flex-wrap gap-2 bg-slate-900/60 rounded-xl p-3 border border-slate-800">
        {tips.map((tip, index) => {
          const isGood = tip.type === "good";
          const color  = isGood ? "#4ade80" : "#fbbf24";
          return (
            <span
              key={index}
              className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
              style={{ background: `${color}10`, color, border: `1px solid ${color}25` }}
            >
              <span>{isGood ? "✓" : "⚡"}</span>
              {tip.tip}
            </span>
          );
        })}
      </div>

      {/* Full explanations */}
      <div className="grid grid-cols-1 gap-3">
        {tips.map((tip, index) => (
          <TipCard
            key={index}
            tip={tip.tip}
            explanation={tip.explanation}
            type={tip.type}
          />
        ))}
      </div>
    </div>
  );
};

const Details = ({ feedback }: { feedback: Feedback }) => {
  return (
    <div
      className="flex flex-col gap-1 rounded-2xl overflow-hidden border border-slate-700/50"
      style={{ background: "#0d1526" }}
    >
      <div className="px-5 py-4 border-b border-slate-800">
        <h3 className="text-base font-bold text-slate-100">Detailed Breakdown</h3>
        <p className="text-xs text-slate-500 mt-0.5">Click each category to expand feedback</p>
      </div>
      <div className="p-2">
        <Accordion allowMultiple>
          <AccordionItem id="tone-style" className="!border-slate-800 rounded-xl overflow-hidden mb-1">
            <AccordionHeader itemId="tone-style" className="hover:bg-slate-800/50 rounded-xl">
              <CategoryHeader title="Tone & Style" categoryScore={feedback.toneAndStyle.score} />
            </AccordionHeader>
            <AccordionContent itemId="tone-style">
              <CategoryContent tips={feedback.toneAndStyle.tips} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem id="content" className="!border-slate-800 rounded-xl overflow-hidden mb-1">
            <AccordionHeader itemId="content" className="hover:bg-slate-800/50 rounded-xl">
              <CategoryHeader title="Content" categoryScore={feedback.content.score} />
            </AccordionHeader>
            <AccordionContent itemId="content">
              <CategoryContent tips={feedback.content.tips} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem id="structure" className="!border-slate-800 rounded-xl overflow-hidden mb-1">
            <AccordionHeader itemId="structure" className="hover:bg-slate-800/50 rounded-xl">
              <CategoryHeader title="Structure" categoryScore={feedback.structure.score} />
            </AccordionHeader>
            <AccordionContent itemId="structure">
              <CategoryContent tips={feedback.structure.tips} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem id="skills" className="!border-slate-800 rounded-xl overflow-hidden">
            <AccordionHeader itemId="skills" className="hover:bg-slate-800/50 rounded-xl">
              <CategoryHeader title="Skills" categoryScore={feedback.skills.score} />
            </AccordionHeader>
            <AccordionContent itemId="skills">
              <CategoryContent tips={feedback.skills.tips} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
};

export default Details;
