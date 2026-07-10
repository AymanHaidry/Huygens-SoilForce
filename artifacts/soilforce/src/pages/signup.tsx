import { useState } from "react";
import { useLocation, Link } from "wouter";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function Signup() {
  const [step, setStep] = useState(1);
  const [accountType, setAccountType] = useState<string>("");
  
  // Step 2 Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  
  // Institution Specific
  const [instName, setInstName] = useState("");
  const [instKind, setInstKind] = useState("school");
  const [instCity, setInstCity] = useState("");
  const [instState, setInstState] = useState("");
  const [instCountry, setInstCountry] = useState("");
  const [instWebsite, setInstWebsite] = useState("");

  const [loading, setLoading] = useState(false);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);

  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            account_type: accountType,
          },
        },
      });

      if (error) throw error;

      if (data.session) {
        // Immediate login
        if (accountType === 'institution_admin') {
          const { data: inst, error: instError } = await supabase.from('institutions').insert({
            name: instName,
            kind: instKind,
            city: instCity,
            state: instState,
            country: instCountry,
            website: instWebsite,
            created_by: data.user?.id
          }).select().single();

          if (instError) throw instError;

          if (inst && data.user) {
            await supabase.from('institution_members').insert({
              institution_id: inst.id,
              user_id: data.user.id,
              role: 'admin',
              status: 'active'
            });
            await supabase.from('profiles').update({ institution_id: inst.id }).eq('id', data.user.id);
          }
        }
        
        toast({
          title: "Welcome to Huygens SoilForce",
          description: "Your account has been created.",
        });
        setLocation("/dashboard");
      } else {
        // Requires email confirmation
        setNeedsEmailConfirmation(true);
      }
    } catch (err: any) {
      toast({
        title: "Registration failed",
        description: err.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (needsEmailConfirmation) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-6 bg-card p-8 rounded-xl border border-border shadow-sm text-center">
          <h2 className="text-2xl font-serif text-primary">Check Your Email</h2>
          <p className="text-muted-foreground">
            We sent a confirmation link to <strong>{email}</strong>. Please confirm your email to activate your account.
          </p>
          <Button onClick={() => setLocation("/login")} variant="outline" className="w-full">
            Return to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-serif text-primary tracking-tight">Become an Observer</h1>
          <p className="text-muted-foreground">Join the citizen-science network</p>
        </div>

        <div className="bg-card p-6 md:p-8 rounded-xl border border-border shadow-sm">
          {step === 1 ? (
            <div className="space-y-6">
              <h2 className="text-xl font-medium mb-4">How will you participate?</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { id: 'individual', label: 'Individual / Hobbyist', desc: 'Deploy personal sensors' },
                  { id: 'student', label: 'Student', desc: 'Learn and analyze data' },
                  { id: 'educator', label: 'Educator', desc: 'Teach with real-world data' },
                  { id: 'researcher', label: 'Researcher', desc: 'Access network datasets' },
                  { id: 'institution_admin', label: 'Register an Institution', desc: 'School, University, or Agency' }
                ].map((type) => (
                  <Card 
                    key={type.id} 
                    className={`cursor-pointer transition-colors ${accountType === type.id ? 'border-primary bg-primary/5' : 'hover:border-primary/50'}`}
                    onClick={() => setAccountType(type.id)}
                  >
                    <CardContent className="p-4">
                      <div className="font-medium">{type.label}</div>
                      <div className="text-xs text-muted-foreground mt-1">{type.desc}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button 
                className="w-full mt-6" 
                disabled={!accountType}
                onClick={() => setStep(2)}
              >
                Continue
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-medium">
                  {accountType === 'institution_admin' ? 'Register Institution' : 'Create Account'}
                </h2>
                <Button variant="ghost" size="sm" type="button" onClick={() => setStep(1)}>
                  Back
                </Button>
              </div>

              {accountType === 'institution_admin' && (
                <div className="space-y-4 p-4 bg-muted/30 rounded-lg border border-border/50">
                  <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-2">Institution Details</h3>
                  <div className="space-y-2">
                    <Label htmlFor="instName">Institution Name</Label>
                    <Input id="instName" value={instName} onChange={(e) => setInstName(e.target.value)} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="instKind">Type</Label>
                      <Select value={instKind} onValueChange={setInstKind}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="school">School</SelectItem>
                          <SelectItem value="university">University</SelectItem>
                          <SelectItem value="agency">Agency</SelectItem>
                          <SelectItem value="nonprofit">Non-Profit</SelectItem>
                          <SelectItem value="company">Company</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="instCountry">Country</Label>
                      <Input id="instCountry" value={instCountry} onChange={(e) => setInstCountry(e.target.value)} required />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="instCity">City</Label>
                      <Input id="instCity" value={instCity} onChange={(e) => setInstCity(e.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="instState">State / Region</Label>
                      <Input id="instState" value={instState} onChange={(e) => setInstState(e.target.value)} required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instWebsite">Website (Optional)</Label>
                    <Input id="instWebsite" type="url" value={instWebsite} onChange={(e) => setInstWebsite(e.target.value)} />
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider mb-2">
                  {accountType === 'institution_admin' ? 'Administrator Details' : 'Your Details'}
                </h3>
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="bg-transparent"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-transparent"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="bg-transparent"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Processing..." : "Complete Registration"}
              </Button>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
