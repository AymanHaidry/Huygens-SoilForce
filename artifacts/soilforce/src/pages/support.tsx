import { Link } from "wouter";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const faqs = [
  {
    q: "What microcontrollers are supported?",
    a: "We currently support the ESP32, ESP8266, Arduino Uno WiFi Rev2, and Raspberry Pi lines. The platform is agnostic—as long as your device can make an HTTPS POST request, it can be a SoilForce node."
  },
  {
    q: "Is the data really open?",
    a: "Yes. All anonymized environmental readings are available through our public API for researchers, students, and developers. Precise geolocation is obscured to protect user privacy unless explicitly opted-in by institutional partners."
  },
  {
    q: "How do I calibrate my soil moisture sensor?",
    a: "Capacitive sensors need to be calibrated for your specific soil type. You'll need to take a reading in bone-dry soil, and another in fully saturated soil. Check our Documentation hub for the complete step-by-step guide."
  },
  {
    q: "Can I use my own custom sensors?",
    a: "Absolutely. If you have a sensor type that isn't currently listed in our supported types (e.g., specific gas sensors), please contact support and we can add the schema for your device."
  },
  {
    q: "What is an Institution account?",
    a: "Institutions (schools, universities, nonprofits) can group multiple users and stations under one umbrella, making it easy for a teacher to manage a classroom's worth of nodes and view aggregate data."
  }
];

export default function Support() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-serif text-primary tracking-tight mb-4">Support & FAQ</h1>
        <p className="text-lg text-muted-foreground">
          Common questions about building and maintaining your node.
        </p>
      </div>

      <div className="mb-16">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left font-medium text-lg">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed text-base">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="bg-card border border-border/40 rounded-2xl p-8 text-center">
        <h3 className="text-xl font-serif mb-2">Still need help?</h3>
        <p className="text-muted-foreground mb-6">
          Our engineering team is here to assist with firmware issues, hardware troubleshooting, or institutional setups.
        </p>
        <Link href="/contact">
          <Button variant="default">Contact Support</Button>
        </Link>
      </div>
    </div>
  );
}
