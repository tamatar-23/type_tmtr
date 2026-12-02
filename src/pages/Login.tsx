import { useState } from "react";
import { Link } from "react-router-dom";
import { Github, AlertCircle, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { SiteHeader, SiteFooter } from "@/components/layout/SiteChrome";

const Login = () => {
  const { user, signInWithGoogle, signInWithGithub } = useAuth();
  const [isLoading, setIsLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setIsLoading("google");
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setIsLoading(null);
    }
  };

  const handleGithub = async () => {
    setIsLoading("github");
    setError(null);
    try {
      await signInWithGithub();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "GitHub sign-in failed.");
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink">
      <SiteHeader />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-surface border border-line-strong rounded-md p-7 sm:p-8 space-y-6 animate-view-enter">
          <div className="space-y-2 border-b border-line pb-5">
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-muted">
              cloud telemetry sync
            </div>
            <h1 className="h1-editorial text-3xl">
              Sync your typing <span className="accent-italic">records</span>.
            </h1>
            <p className="text-sm font-sans text-muted leading-relaxed">
              Sign in to back up personal records and merge any local sessions saved in this browser.
            </p>
          </div>

          {user ? (
            <div className="space-y-4">
              <div className="p-3.5 bg-bg border border-line rounded-sm text-xs font-mono text-muted">
                Signed in as <span className="text-ink">{user.email || user.displayName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Link
                  to="/user"
                  className="btn-tactile btn-primary-editorial flex-1 py-2.5 text-xs"
                >
                  <span>Open records</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/"
                  className="btn-tactile btn-secondary-editorial flex-1 py-2.5 text-xs"
                >
                  <span>Return to typing</span>
                </Link>
              </div>
            </div>
          ) : (
            <>
              {error && (
                <div className="p-3.5 bg-bg border border-fail/50 rounded-sm flex items-start gap-2.5 text-xs">
                  <AlertCircle className="w-4 h-4 text-fail shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <div className="font-display font-medium text-ink">Authentication error</div>
                    <div className="font-sans text-muted">{error}</div>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={isLoading !== null}
                  className="btn-tactile btn-primary-editorial w-full py-2.5 px-4 text-sm disabled:opacity-60"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span>
                    {isLoading === "google" ? "Connecting Google..." : "Sign in with Google"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleGithub}
                  disabled={isLoading !== null}
                  className="btn-tactile btn-secondary-editorial w-full py-2.5 px-4 text-sm disabled:opacity-60"
                >
                  <Github className="w-4 h-4" />
                  <span>
                    {isLoading === "github" ? "Connecting GitHub..." : "Sign in with GitHub"}
                  </span>
                </button>
              </div>

              <div className="pt-3 border-t border-line flex items-center justify-between text-xs font-mono text-faint">
                <span>account optional</span>
                <Link to="/" className="text-muted hover:text-ink transition-colors">
                  continue offline
                </Link>
              </div>
            </>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
};

export default Login;
