import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Mail, MessageSquare } from "lucide-react";

export default function Contact() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API delay
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: "Message Sent",
        description: "We've received your inquiry and will be in touch shortly.",
      });
      (e.target as HTMLFormElement).reset();
    }, 800);
  };

  return (
    <div className="container mx-auto px-4 py-16 max-w-5xl">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div>
          <h1 className="text-4xl font-serif text-primary tracking-tight mb-6">Get in Touch</h1>
          <p className="text-lg text-muted-foreground mb-12">
            Whether you're an educator looking to outfit a classroom, an investor interested in our mission, or a developer stuck on firmware—we want to hear from you.
          </p>

          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="bg-secondary/10 p-3 rounded-full text-secondary">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Email</h3>
                <p className="text-muted-foreground mb-1">For all general inquiries:</p>
                <a href="mailto:aymanhaidry2022@outlook.com" className="text-primary hover:underline font-mono text-sm">aymanhaidry2022@outlook.com</a>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="bg-secondary/10 p-3 rounded-full text-secondary">
                <MessageSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-medium text-foreground">Mission</h3>
                <p className="text-muted-foreground">
                  Huygens Labs is dedicated to democratizing environmental data collection through open hardware and citizen science.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <Card className="bg-card/50 backdrop-blur border-border/40 shadow-sm">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">First Name</label>
                    <Input required placeholder="Jane" className="bg-background/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Last Name</label>
                    <Input required placeholder="Doe" className="bg-background/50" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Email Address</label>
                  <Input required type="email" placeholder="jane@example.com" className="bg-background/50" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Subject</label>
                  <Input required placeholder="How can we help?" className="bg-background/50" />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Message</label>
                  <Textarea 
                    required 
                    placeholder="Provide as much detail as possible..." 
                    className="min-h-[150px] bg-background/50" 
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
