import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { SiteHeader, SiteFooter } from "@/components/layout/SiteChrome";

const NotFound = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <SiteHeader />

      <main className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-surface border border-line rounded-md p-8 space-y-5 animate-view-enter">
          <div className="font-mono text-xs text-accent">status 404 · {location.pathname}</div>
          <h1 className="h1-editorial text-3xl">
            Requested route not <span className="accent-italic">found</span>.
          </h1>
          <p className="text-sm font-sans text-muted leading-relaxed">
            The path you entered does not correspond to an active view in type.tmtr.
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="btn-tactile btn-primary-editorial px-4 py-2 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to typing</span>
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};

export default NotFound;
