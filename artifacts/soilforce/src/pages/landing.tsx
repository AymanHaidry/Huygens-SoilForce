import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center">
      <section className="w-full py-24 md:py-32 lg:py-48 px-4 flex flex-col items-center text-center">
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-serif text-primary tracking-tight max-w-4xl leading-tight mb-6">
          Observing the earth, <br />
          <span className="italic opacity-80">together.</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-12 font-light leading-relaxed">
          Huygens SoilForce is a distributed, citizen-science network. Deploy a sensor, contribute to a public, long-term dataset, and help us understand the subtle rhythms of our environment.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href="/signup">
            <Button size="lg" className="rounded-full px-8 text-base">
              Become an Observer
            </Button>
          </Link>
          <Link href="/network">
            <Button size="lg" variant="outline" className="rounded-full px-8 text-base bg-transparent border-primary/20 text-primary hover:bg-primary/5">
              Explore the Network
            </Button>
          </Link>
        </div>
      </section>

      <section className="w-full bg-secondary/5 border-t border-border/40 py-24 px-4">
        <div className="container mx-auto grid md:grid-cols-3 gap-12 text-center md:text-left">
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="h-12 w-12 rounded-full bg-secondary/20 flex items-center justify-center text-secondary-foreground">
              <span className="font-serif italic text-xl">1</span>
            </div>
            <h3 className="text-xl font-medium text-primary">Deploy a Station</h3>
            <p className="text-muted-foreground leading-relaxed">
              Set up a DIY or kit sensor station in your schoolyard, garden, or local park. Our instruments quietly collect moisture, temperature, and light data.
            </p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="h-12 w-12 rounded-full bg-secondary/20 flex items-center justify-center text-secondary-foreground">
              <span className="font-serif italic text-xl">2</span>
            </div>
            <h3 className="text-xl font-medium text-primary">Continuous Upload</h3>
            <p className="text-muted-foreground leading-relaxed">
              Data is transmitted continuously, building a high-resolution, long-term timeline of environmental conditions.
            </p>
          </div>
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="h-12 w-12 rounded-full bg-secondary/20 flex items-center justify-center text-secondary-foreground">
              <span className="font-serif italic text-xl">3</span>
            </div>
            <h3 className="text-xl font-medium text-primary">A Shared Resource</h3>
            <p className="text-muted-foreground leading-relaxed">
              The true product is the dataset. Researchers and students alike gain access to a growing repository of granular climate truths.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
