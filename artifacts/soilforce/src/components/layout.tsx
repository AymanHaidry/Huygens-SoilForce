import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-supabase";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { session, user, loading } = useAuth();
  const { data: profile } = useProfile(user?.id);
  const [location] = useLocation();

  const isPublicPage = location === "/" || location === "/login" || location === "/signup";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans">
      <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-lg font-serif font-medium tracking-tight text-primary flex items-center gap-2">
              Huygens <span className="opacity-60">SoilForce</span>
            </Link>
            <nav className="hidden lg:flex items-center gap-1 text-sm font-medium text-muted-foreground">
              {(!isPublicPage && session) && (
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-primary outline-none">
                    Application <ChevronDown className="w-4 h-4 opacity-50" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-48">
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard" className="w-full">Dashboard</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/stations" className="w-full">Stations</Link>
                    </DropdownMenuItem>
                    {profile?.account_type === 'institution_admin' && (
                      <DropdownMenuItem asChild>
                        <Link href="/institution/members" className="w-full">Institution</Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/settings" className="w-full">Settings</Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-primary outline-none">
                  Resources <ChevronDown className="w-4 h-4 opacity-50" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link href="/network" className="w-full">Network Map</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/data" className="w-full">Data Explorer</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/docs" className="w-full">Documentation</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/docs/hardware" className="w-full">Hardware Guide</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/store" className="w-full">Equipment Store</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 px-3 py-2 rounded-md transition-colors hover:text-primary outline-none">
                  Company <ChevronDown className="w-4 h-4 opacity-50" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href="/investors" className="w-full">Investors</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/support" className="w-full">Support</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/contact" className="w-full">Contact Us</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/legal/terms" className="w-full">Terms of Service</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/legal/privacy" className="w-full">Privacy Policy</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/legal/data-license" className="w-full">Data License</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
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
      <footer className="border-t border-border/40 py-16 text-sm text-muted-foreground bg-secondary/5 mt-auto">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 lg:col-span-2">
            <Link href="/" className="text-xl font-serif font-medium tracking-tight text-primary flex items-center gap-2 mb-4">
              Huygens <span className="opacity-60">SoilForce</span>
            </Link>
            <p className="text-muted-foreground max-w-sm leading-relaxed mb-6">
              A distributed, citizen-science network collecting granular environmental data.
            </p>
            <span className="opacity-60 font-serif italic">Observation. Curiosity. Patience.</span>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-4">Application</h4>
            <ul className="space-y-3">
              <li><Link href="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link></li>
              <li><Link href="/stations" className="hover:text-primary transition-colors">Stations</Link></li>
              <li><Link href="/settings" className="hover:text-primary transition-colors">Settings</Link></li>
              <li><Link href="/signup" className="hover:text-primary transition-colors">Sign Up</Link></li>
              <li><Link href="/login" className="hover:text-primary transition-colors">Log In</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-4">Resources</h4>
            <ul className="space-y-3">
              <li><Link href="/network" className="hover:text-primary transition-colors">Network Map</Link></li>
              <li><Link href="/data" className="hover:text-primary transition-colors">Data Explorer</Link></li>
              <li><Link href="/docs" className="hover:text-primary transition-colors">Documentation</Link></li>
              <li><Link href="/docs/hardware" className="hover:text-primary transition-colors">Hardware Guide</Link></li>
              <li><Link href="/store" className="hover:text-primary transition-colors">Equipment Store</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-4">Company</h4>
            <ul className="space-y-3">
              <li><Link href="/investors" className="hover:text-primary transition-colors">Investors</Link></li>
              <li><Link href="/support" className="hover:text-primary transition-colors">Support</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
              <li><Link href="/legal/terms" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
              <li><Link href="/legal/data-license" className="hover:text-primary transition-colors">Data License</Link></li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 pt-8 border-t border-border/40 flex flex-col md:flex-row justify-between items-center gap-4">
          <span>&copy; {new Date().getFullYear()} Huygens Labs. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
