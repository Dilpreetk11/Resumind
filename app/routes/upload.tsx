import { type FormEvent, useState } from "react";
import Navbar from "~/components/Navbar";
import FileUploader from "~/components/FileUploader";
import { usePuterStore } from "~/lib/puter";
import { useNavigate } from "react-router";
import { convertPdfToImage } from "~/lib/pdf2img";
import { generateUUID } from "~/lib/utils";
import { prepareInstructions } from "../../constants";

const STEPS = [
  "Uploading resume file…",
  "Converting to image…",
  "Uploading preview image…",
  "Preparing data…",
  "Running AI analysis (this may take 30–60s)…",
  "Saving report…",
];

function extractJSON(raw: string): string {
  // Remove markdown code fences if present
  const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) return fenceMatch[1].trim();
  // Try to find first { … }
  const start = raw.indexOf("{");
  const end   = raw.lastIndexOf("}");
  if (start !== -1 && end !== -1) return raw.slice(start, end + 1);
  return raw.trim();
}

const MOCK_FEEDBACK: Feedback = {
  overallScore: 82,
  ATS: {
    score: 85,
    tips: [
      { type: "good", tip: "Industry standard headings used" },
      { type: "improve", tip: "Missing critical keywords from the job description" }
    ]
  },
  toneAndStyle: {
    score: 88,
    tips: [
      { type: "good", tip: "Professional tone", explanation: "The language is objective and professional throughout the entire document." },
      { type: "improve", tip: "Use stronger action verbs", explanation: "Replace passive verbs like 'helped' or 'worked on' with high-impact words like 'Spearheaded' or 'Architected'." }
    ]
  },
  content: {
    score: 75,
    tips: [
      { type: "improve", tip: "Quantify your achievements", explanation: "You mentioned improving system performance, but didn't specify by what percentage. E.g. 'Improved load time by 34%'." }
    ]
  },
  structure: {
    score: 92,
    tips: [
      { type: "good", tip: "Clean and scannable layout", explanation: "The resume is easy to read quickly with good use of whitespace and bullet points." }
    ]
  },
  skills: {
    score: 70,
    tips: [
      { type: "improve", tip: "Missing contextual skill application", explanation: "While you listed React in skills, your experience section doesn't mention how you used it to solve problems." }
    ]
  }
};

const Upload = () => {
  const { fs, ai, kv } = usePuterStore();
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusText, setStatusText]     = useState("");
  const [stepIdx, setStepIdx]           = useState(0);
  const [file, setFile]                 = useState<File | null>(null);
  const [error, setError]               = useState<string | null>(null);

  const setStep = (i: number) => {
    setStepIdx(i);
    setStatusText(STEPS[i] ?? "Processing…");
  };

  const handleAnalyze = async ({
    companyName,
    jobTitle,
    jobDescription,
    file,
    useMock,
  }: {
    companyName: string;
    jobTitle: string;
    jobDescription: string;
    file: File;
    useMock: boolean;
  }) => {
    setIsProcessing(true);
    setError(null);

    try {
      // Step 0 — Upload PDF
      setStep(0);
      const uploadedFile = await fs.upload([file]);
      if (!uploadedFile) throw new Error("Failed to upload resume file. Please try again.");

      // Step 1 — Convert to image
      setStep(1);
      const imageFile = await convertPdfToImage(file);
      if (!imageFile.file) throw new Error("Failed to convert PDF to image.");

      // Step 2 — Upload image
      setStep(2);
      const uploadedImage = await fs.upload([imageFile.file]);
      if (!uploadedImage) throw new Error("Failed to upload preview image.");

      // Step 3 — Persist initial record
      setStep(3);
      const uuid = generateUUID();
      const data: any = {
        id: uuid,
        resumePath: uploadedFile.path,
        imagePath:  uploadedImage.path,
        companyName,
        jobTitle,
        jobDescription,
        feedback: null,
      };
      await kv.set(`resume:${uuid}`, JSON.stringify(data));

      let parsedFeedback: Feedback;

      if (useMock) {
        setStep(4);
        // Simulate network delay
        await new Promise((r) => setTimeout(r, 2000));
        parsedFeedback = MOCK_FEEDBACK;
      } else {
        // Step 4 — AI analysis
        setStep(4);
        const aiFeedback = await ai.feedback(
          uploadedFile.path,
          prepareInstructions({ jobTitle, jobDescription })
        );

        if (!aiFeedback) throw new Error("AI analysis returned no response. Please try again.");

        // Extract raw text from response (content may be string or array)
        let rawText: string;
        const content = aiFeedback.message?.content;
        if (typeof content === "string") {
          rawText = content;
        } else if (Array.isArray(content) && content.length > 0) {
          rawText = content[0]?.text ?? "";
        } else {
          throw new Error("Unexpected AI response format.");
        }

        // Strip markdown fences and parse JSON
        const jsonStr = extractJSON(rawText);
        try {
          parsedFeedback = JSON.parse(jsonStr);
        } catch {
          console.error("Raw AI text:", rawText);
          throw new Error("AI returned invalid JSON. Raw response logged to console.");
        }
      }

      // Step 5 — Save final record
      setStep(5);
      data.feedback = parsedFeedback;
      await kv.set(`resume:${uuid}`, JSON.stringify(data));

      navigate(`/resume/${uuid}`);
    } catch (err: any) {
      console.error("Analysis error:", err);
      let msg = typeof err === "string" ? err : err?.message;
      if (!msg && err) {
        try { msg = JSON.stringify(err); } catch {}
      }
      setError(`[Failed at Step ${stepIdx + 1}] ${msg || "Unknown error"}`);
      setIsProcessing(false);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget.closest("form");
    if (!form || !file) return;
    const fd = new FormData(form);
    handleAnalyze({
      companyName:    fd.get("company-name") as string,
      jobTitle:       fd.get("job-title") as string,
      jobDescription: fd.get("job-description") as string,
      useMock:        fd.get("use-mock") === "on",
      file,
    });
  };

  return (
    <main
      className="!pt-0 min-h-screen"
      style={{
        background:
          "radial-gradient(ellipse 100% 40% at 50% 0%, rgba(109,40,217,0.12) 0%, #060912 60%)",
      }}
    >
      <div className="pt-6 px-6">
        <Navbar />
      </div>

      <section className="main-section">
        <div className="page-heading">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-violet-400 bg-violet-900/20 border border-violet-700/30 px-4 py-1.5 rounded-full mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse"></span>
            Claude AI Analysis
          </div>
          <h1>Smart Feedback for Your Dream Job</h1>
          <h2 className="!text-slate-400 !text-lg font-normal">
            Drop your resume for an ATS score and recruiter-ready improvement tips
          </h2>
        </div>

        {/* Processing overlay */}
        {isProcessing ? (
          <div
            className="w-full max-w-xl rounded-2xl p-10 flex flex-col items-center gap-6"
            style={{
              background: "rgba(15,23,42,0.8)",
              border: "1px solid rgba(109,40,217,0.25)",
            }}
          >
            <div className="w-14 h-14 rounded-full border-2 border-violet-700 border-t-violet-300 animate-spin" />
            <div className="flex flex-col items-center gap-2 text-center">
              <p className="text-slate-200 font-semibold">{statusText}</p>
              <p className="text-slate-500 text-sm">
                Step {stepIdx + 1} of {STEPS.length}
              </p>
            </div>
            {/* Step progress dots */}
            <div className="w-full flex gap-1.5">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className="flex-1 h-1 rounded-full transition-all duration-500"
                  style={{
                    background:
                      i <= stepIdx
                        ? "linear-gradient(90deg,#7c3aed,#6366f1)"
                        : "#1e293b",
                  }}
                />
              ))}
            </div>
            <p className="text-xs text-slate-600 text-center">
              AI analysis can take 30–60 seconds. Please keep this page open.
            </p>
          </div>
        ) : (
          /* Upload form */
          <div
            className="w-full max-w-2xl rounded-2xl p-8"
            style={{
              background: "rgba(15,23,42,0.75)",
              border: "1px solid rgba(109,40,217,0.2)",
              backdropFilter: "blur(16px)",
            }}
          >
            {/* Error banner */}
            {error && (
              <div
                className="mb-6 p-4 rounded-xl text-sm text-rose-300 flex items-start gap-2"
                style={{
                  background: "rgba(248,113,113,0.08)",
                  border: "1px solid rgba(248,113,113,0.25)",
                }}
              >
                <span className="flex-shrink-0 text-base">⚠</span>
                <div>
                  <p className="font-semibold mb-0.5">Analysis failed</p>
                  <p className="text-rose-400/80">{error}</p>
                  <p className="text-slate-500 text-xs mt-2">
                    Make sure you are signed in to Puter and your account has AI credits.
                  </p>
                </div>
              </div>
            )}

            <form
              id="upload-form"
              onSubmit={handleSubmit}
              className="flex flex-col gap-5 w-full"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="form-div">
                  <label htmlFor="company-name">Company Name</label>
                  <input
                    type="text"
                    name="company-name"
                    id="company-name"
                    placeholder="e.g. Google, Apple…"
                    required
                  />
                </div>
                <div className="form-div">
                  <label htmlFor="job-title">Job Title</label>
                  <input
                    type="text"
                    name="job-title"
                    id="job-title"
                    placeholder="e.g. Senior Engineer…"
                    required
                  />
                </div>
              </div>

              <div className="form-div">
                <label htmlFor="job-description">Job Description</label>
                <textarea
                  rows={5}
                  name="job-description"
                  id="job-description"
                  placeholder="Paste the full job description here for the most accurate analysis…"
                  required
                />
              </div>

              <div className="form-div">
                <label htmlFor="uploader">Resume (PDF)</label>
                <FileUploader onFileSelect={(f) => setFile(f)} />
              </div>

              <div className="flex items-center gap-3 p-4 rounded-xl border border-violet-500/20 bg-violet-500/5 mt-2">
                <input
                  type="checkbox"
                  name="use-mock"
                  id="use-mock"
                  className="w-5 h-5 accent-violet-600 rounded bg-slate-900 border-slate-700 cursor-pointer"
                />
                <label htmlFor="use-mock" className="flex flex-col cursor-pointer select-none">
                  <span className="text-sm font-semibold text-violet-300">Use Demo Mode (No AI Credits)</span>
                  <span className="text-xs text-slate-500">Skips Claude API and generates a rich mock analysis instantly.</span>
                </label>
              </div>

              <button
                className="primary-button text-base py-3"
                type="submit"
                disabled={!file}
                style={{
                  opacity: file ? 1 : 0.4,
                  cursor: file ? "pointer" : "not-allowed",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                Analyse Resume with AI
              </button>
            </form>
          </div>
        )}
      </section>
    </main>
  );
};

export default Upload;
