import { Link, useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import { usePuterStore } from "~/lib/puter";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";

export const meta = () => ([
  { title: "Resumind | Resume Review" },
  { name: "description", content: "Detailed AI-powered overview of your resume" },
]);

const Resume = () => {
  const { auth, isLoading, fs, kv } = usePuterStore();
  const { id } = useParams();
  const [imageUrl, setImageUrl]     = useState("");
  const [resumeUrl, setResumeUrl]   = useState("");
  const [feedback, setFeedback]     = useState<Feedback | null>(null);
  const [company, setCompany]       = useState("");
  const [jobTitle, setJobTitle]     = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) navigate(`/auth?next=/resume/${id}`);
  }, [isLoading]);

  useEffect(() => {
    const loadResume = async () => {
      try {
        const resume = await kv.get(`resume:${id}`);
        
        if (!resume) {
          setFeedback(null); // Keeps it loading; maybe add a "Not found" state
          return;
        }
        
        const data = JSON.parse(resume);
        setCompany(data.companyName || "");
        setJobTitle(data.jobTitle || "");

        // Try load files but don't stop if they fail
        try {
          if (data.resumePath) {
            const resumeBlob = await fs.read(data.resumePath);
            if (resumeBlob) setResumeUrl(URL.createObjectURL(new Blob([resumeBlob], { type: "application/pdf" })));
          }
        } catch (err) {
          console.error("Failed to load PDF blob:", err);
        }

        try {
          if (data.imagePath) {
            const imageBlob = await fs.read(data.imagePath);
            if (imageBlob) setImageUrl(URL.createObjectURL(imageBlob));
          }
        } catch (err) {
          console.error("Failed to load Image blob:", err);
        }

      // Set feedback
        if (data.feedback && typeof data.feedback === "object") {
          setFeedback(data.feedback as Feedback);
        } else if (typeof data.feedback === "string" && data.feedback.trim() !== "") {
          try {
            setFeedback(JSON.parse(data.feedback));
          } catch {
            console.error("Could not parse feedback string:", data.feedback);
            setFeedback({ _debug: data } as any);
          }
        } else {
          // If feedback is empty or missing, it means analysis hasn't completed or failed.
          console.warn("Feedback is empty or invalid in KV store.");
          setFeedback({ _debug: data } as any);
        }
      } catch (err) {
        console.error("Failed to load resume data:", err);
      }
    };
    loadResume();
  }, [id]);

  return (
    <main
      className="!pt-0 min-h-screen"
      style={{ background: "#060912" }}
    >
      {/* Sticky nav */}
      <nav className="resume-nav">
        <Link to="/" className="back-button">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back to Dashboard
        </Link>

        {/* Meta info */}
        {(company || jobTitle) && (
          <div className="hidden sm:flex items-center gap-3">
            {company && (
              <span className="text-sm font-semibold text-slate-300">{company}</span>
            )}
            {jobTitle && (
              <span className="text-xs px-2.5 py-1 rounded-full text-violet-300"
                style={{ background: "rgba(109,40,217,0.15)", border: "1px solid rgba(109,40,217,0.3)" }}>
                {jobTitle}
              </span>
            )}
          </div>
        )}

        {resumeUrl && (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="primary-button text-sm w-fit"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Download PDF
          </a>
        )}
      </nav>

      <div className="flex flex-row w-full max-lg:flex-col-reverse">
        {/* Left: Resume preview */}
        <section
          className="feedback-section items-center justify-center sticky top-[57px] h-[calc(100vh-57px)] max-lg:static max-lg:h-auto"
          style={{ background: "rgba(6,9,18,0.95)" }}
        >
          {imageUrl ? (
            <div
              className="animate-in fade-in duration-700 w-full h-full flex items-center justify-center p-6"
            >
              <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="block w-full max-h-full">
                <img
                  src={imageUrl}
                  className="w-full h-full object-contain rounded-2xl shadow-2xl shadow-black/60"
                  style={{ border: "1px solid rgba(109,40,217,0.25)", maxHeight: "calc(100vh - 120px)" }}
                  title="Resume Preview — click to open PDF"
                  alt="Resume preview"
                />
              </a>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 h-full text-slate-600">
              <div className="w-10 h-10 rounded-full border-2 border-slate-700 border-t-violet-500 animate-spin" />
              <p className="text-sm">Loading preview…</p>
            </div>
          )}
        </section>

        {/* Right: Feedback panels */}
        <section
          className="feedback-section max-lg:w-full"
          style={{ background: "#060912" }}
        >
          <div className="flex flex-col gap-2 mb-2">
            <h2 className="text-2xl font-bold text-slate-100">Resume Review</h2>
            {(company || jobTitle) && (
              <p className="text-sm text-slate-500">
                {company && <span className="font-medium text-slate-400">{company}</span>}
                {company && jobTitle && <span className="mx-2">·</span>}
                {jobTitle && <span>{jobTitle}</span>}
              </p>
            )}
          </div>

          {feedback ? (
            (feedback as any)._debug ? (
              <div className="flex flex-col gap-4 bg-slate-900 border border-rose-500/30 p-6 rounded-2xl text-slate-300">
                <h3 className="text-xl font-bold text-rose-400">AI Feedback Missing</h3>
                <p className="text-sm">We couldn't find valid AI feedback for this resume. Here is the raw database record:</p>
                <pre className="text-xs bg-black/40 p-4 rounded-xl overflow-x-auto text-amber-300">
                  {JSON.stringify((feedback as any)._debug, null, 2)}
                </pre>
                <div className="mt-2">
                  <p className="text-sm">Please hit "Back to Dashboard" and upload your resume again!</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-5 animate-in fade-in duration-700">
                <Summary feedback={feedback} />
                <ATS score={feedback.ATS?.score || 0} suggestions={feedback.ATS?.tips || []} />
                <Details feedback={feedback} />
              </div>
            )
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 py-20">
              <div className="w-10 h-10 rounded-full border-2 border-violet-700 border-t-violet-300 animate-spin" />
              <p className="text-sm text-slate-500">Loading AI feedback…</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
export default Resume;
