import { Link } from "wouter";
import { useNetworkStatsExtended } from "@/hooks/use-supabase";
import { Button } from "@/components/ui/button";

export default function Investors() {
  const { data: stats } = useNetworkStatsExtended();

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto px-4 py-24 max-w-4xl">
        <div className="mb-16">
          <h1 className="text-5xl font-serif text-primary tracking-tight mb-8">Building the Planet's Nervous System</h1>
          <p className="text-2xl text-muted-foreground font-serif leading-relaxed">
            Huygens Labs is deploying a decentralized, high-resolution environmental sensor network powered by citizen scientists, schools, and researchers.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-24 py-12 border-y border-border/40">
          <div>
            <div className="text-4xl font-light text-foreground mb-2">{stats?.totalStations || '--'}</div>
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Nodes</div>
          </div>
          <div>
            <div className="text-4xl font-light text-foreground mb-2">{stats?.totalInstitutions || '--'}</div>
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Institutions</div>
          </div>
          <div>
            <div className="text-4xl font-light text-foreground mb-2">{stats ? (stats.totalReadings > 1000 ? `${(stats.totalReadings / 1000).toFixed(1)}k+` : stats.totalReadings) : '--'}</div>
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Data Points</div>
          </div>
          <div>
            <div className="text-4xl font-light text-foreground mb-2">{stats?.distinctSensorTypes || '--'}</div>
            <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Sensor Types</div>
          </div>
        </div>

        <div className="prose prose-lg prose-slate dark:prose-invert max-w-none mb-24">
          <h2 className="font-serif text-3xl">The Mission</h2>
          <p>
            Climate modeling and precision agriculture suffer from a massive data granularity problem. Satellites lack micro-local context, and professional weather stations are too expensive to deploy densely. We are solving this by commoditizing the sensor hardware and building an open data ingest platform.
          </p>
          
          <h2 className="font-serif text-3xl mt-12">The Traction</h2>
          <p>
            Our open-source approach has allowed us to scale rapidly without the capital expenditure typical of hardware networks. By partnering with educational institutions, we've established a beachhead in STEM education that serves as our primary distribution channel.
          </p>
        </div>

        <div className="bg-secondary/10 border border-secondary/20 rounded-2xl p-12 text-center">
          <h3 className="text-2xl font-serif mb-4">Join our Seed Round</h3>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            We are currently raising a Seed round to expand our hardware manufacturing pipeline and scale our institutional outreach team.
          </p>
          <Link href="/contact">
            <Button size="lg" className="rounded-full px-8 font-medium">
              Contact Investor Relations
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
