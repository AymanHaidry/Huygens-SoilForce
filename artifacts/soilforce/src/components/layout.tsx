import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function Layout({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  const [location] = useLocation();

  const isPublicPage = location === "/" || location === "/login" || location === "/signup";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-lg font-serif font-medium tracking-tight text-primary flex items-center gap-2">
              Huygens <span className="opacity-60">SoilForce</span>
            </Link>
            {!isPublicPage && session && (
              <nav className="hidden md:flex items-center gap-1 text-sm font-medium text-muted-foreground">
                <Link href="/dashboard" className={`px-3 py-2 rounded-md transition-colors hover:text-primary ${location === "/dashboard" ? "text-primary bg-primary/5" : ""}`}>
                  Dashboard
                </Link>
                <Link href="/stations" className={`px-3 py-2 rounded-md transition-colors hover:text-primary ${location.startsWith("/stations") ? "text-primary bg-primary/5" : ""}`}>
                  Stations
                </Link>
                <Link href="/network" className={`px-3 py-2 rounded-md transition-colors hover:text-primary ${location === "/network" ? "text-primary bg-primary/5" : ""}`}>
                  Network
                </Link>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-4">
            {!loading && (
              <>
                {session ? (
                  <>
                    <Link href="/settings" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                      Settings
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                      Sign In
                    </Link>
                    <Link href="/signup">
                      <Button variant="secondary" size="sm" className="font-medium rounded-full">
                        Join Network
                      </Button>
                    </Link>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <footer className="border-t border-border/40 py-8 text-center text-sm text-muted-foreground">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <span>&copy; {new Date().getFullYear()} Huygens Labs</span>
          <span className="opacity-60 font-serif italic">Observation. Curiosity. Patience.</span>
        </div>
      </footer>
    </div>
  );
}
