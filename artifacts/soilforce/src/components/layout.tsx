import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-supabase";
import { Button } from "@/components/ui/button";
import { Github } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { session, user, loading } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const [_location] = useLocation();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      <header className="border-b border-border/40 sticky top-0 z-50 bg-background/90 backdrop-blur-sm">
        <div className="container mx-auto px-6 h-14 flex items-center justify-between gap-8">
          <Link href="/" className="font-serif font-medium tracking-tight text-primary text-base shrink-0">
            Huygens <span className="text-foreground/40">SoilForce</span>
          </Link>

          <nav className="hidden md:flex items-center gap-0.5 text-sm text-muted-foreground flex-1">
            {(!loading && session) && (
              <>
                <Link href="/dashboard" className="px-3 py-1.5 rounded-md hover:text-primary hover:bg-primary/5 transition-colors">Dashboard</Link>
                <Link href="/stations" className="px-3 py-1.5 rounded-md hover:text-primary hover:bg-primary/5 transition-colors">Stations</Link>
                {profile?.account_type === "institution_admin" && (
                  <Link href="/institution/members" className="px-3 py-1.5 rounded-md hover:text-primary hover:bg-primary/5 transition-colors">Institution</Link>
                )}
                <span className="mx-2 text-border/60 select-none">|</span>
              </>
            )}
            <Link href="/network" className="px-3 py-1.5 rounded-md hover:text-primary hover:bg-primary/5 transition-colors">Network</Link>
            <Link href="/data" className="px-3 py-1.5 rounded-md hover:text-primary hover:bg-primary/5 transition-colors">Data</Link>
            <Link href="/docs" className="px-3 py-1.5 rounded-md hover:text-primary hover:bg-primary/5 transition-colors">Docs</Link>
            <Link href="/store" className="px-3 py-1.5 rounded-md hover:text-primary hover:bg-primary/5 transition-colors">Store</Link>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {!loading && (
              session ? (
                <Link href="/settings" className="text-sm text-muted-foreground hover:text-primary transition-colors">Settings</Link>
              ) : (
                <>
                  <Link href="/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">Sign In</Link>
                  <Link href="/signup">
                    <Button size="sm" className="rounded-full px-4 h-8 text-xs font-medium">Join Network</Button>
                  </Link>
                </>
              )
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>

      <footer className="border-t border-border/40 py-14 text-sm text-muted-foreground bg-secondary/5 mt-auto">
        <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 mb-10">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="font-serif font-medium tracking-tight text-primary text-base mb-3 inline-block">
              Huygens <span className="text-foreground/40">SoilForce</span>
            </Link>
            <p className="text-muted-foreground max-w-xs leading-relaxed mb-5 text-xs">
              A distributed citizen-science network collecting granular environmental data across the globe.
            </p>
            <a
              href="https://github.com/AymanHaidry/Huygens-SoilForce"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Github className="w-3.5 h-3.5" />
              Open Source on GitHub
            </a>
          </div>

          <div>
            <h4 className="font-medium text-foreground text-xs uppercase tracking-wider mb-4">Application</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link></li>
              <li><Link href="/stations" className="hover:text-primary transition-colors">Stations</Link></li>
              <li><Link href="/network" className="hover:text-primary transition-colors">Network Map</Link></li>
              <li><Link href="/data" className="hover:text-primary transition-colors">Data Explorer</Link></li>
              <li><Link href="/signup" className="hover:text-primary transition-colors">Sign Up</Link></li>
              <li><Link href="/login" className="hover:text-primary transition-colors">Log In</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-foreground text-xs uppercase tracking-wider mb-4">Resources</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/docs" className="hover:text-primary transition-colors">Documentation</Link></li>
              <li><Link href="/docs/setup" className="hover:text-primary transition-colors">Setup Guide</Link></li>
              <li><Link href="/docs/firmware" className="hover:text-primary transition-colors">Firmware</Link></li>
              <li><Link href="/docs/api" className="hover:text-primary transition-colors">API Reference</Link></li>
              <li><Link href="/docs/hardware" className="hover:text-primary transition-colors">Hardware Guide</Link></li>
              <li><Link href="/store" className="hover:text-primary transition-colors">Equipment Store</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-foreground text-xs uppercase tracking-wider mb-4">Company</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              <li><Link href="/investors" className="hover:text-primary transition-colors">Investors</Link></li>
              <li><Link href="/support" className="hover:text-primary transition-colors">Support</Link></li>
              <li><Link href="/legal/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/legal/data-license" className="hover:text-primary transition-colors">Data License</Link></li>
            </ul>
          </div>
        </div>

        <div className="container mx-auto px-6 pt-8 border-t border-border/40 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
          <span>&copy; July 2026 Huygens Labs. All rights reserved.</span>
          <a href="mailto:aymanhaidry2022@outlook.com" className="hover:text-primary transition-colors">
            aymanhaidry2022@outlook.com
          </a>
        </div>
      </footer>
    </div>
  );
}
