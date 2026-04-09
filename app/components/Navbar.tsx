import { Link } from "react-router";
import { usePuterStore } from "~/lib/puter";

const Navbar = () => {
  const { auth } = usePuterStore();

  return (
    <nav className="navbar">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-900/40">
          <span className="text-white font-bold text-sm">R</span>
        </div>
        <p className="text-xl font-bold text-gradient font-['Space_Grotesk']">
          RESUMIND
        </p>
      </Link>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {auth.isAuthenticated && auth.user && (
          <span className="text-sm text-slate-400 hidden sm:block">
            👋 {auth.user.username}
          </span>
        )}
        <Link to="/upload" className="primary-button text-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          Upload Resume
        </Link>
        {auth.isAuthenticated && (
          <button
            onClick={auth.signOut}
            className="text-sm text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-full border border-slate-700 hover:border-slate-500 transition-all duration-200"
          >
            Sign Out
          </button>
        )}
      </div>
    </nav>
  );
};
export default Navbar;
