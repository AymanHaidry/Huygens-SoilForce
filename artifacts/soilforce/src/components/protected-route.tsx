import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!loading && !session) {
      setLocation("/login");
    }
  }, [session, loading, setLocation]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 flex flex-col gap-8 animate-in fade-in duration-1000">
        <Skeleton className="h-8 w-64 bg-primary/5" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 w-full bg-primary/5" />
          <Skeleton className="h-32 w-full bg-primary/5" />
          <Skeleton className="h-32 w-full bg-primary/5" />
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return <>{children}</>;
}
