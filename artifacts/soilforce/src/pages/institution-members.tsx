import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { 
  useProfile, 
  useInstitution, 
  useInstitutionMembers, 
  useInviteInstitutionMember, 
  useUpdateInstitutionMemberRole, 
  useRemoveInstitutionMember 
} from "@/hooks/use-supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function InstitutionMembers() {
  const { user } = useAuth();
  const { data: profile, isLoading: profileLoading } = useProfile(user?.id);
  const institutionId = profile?.institution_id || "";

  const { data: institution, isLoading: instLoading } = useInstitution(institutionId);
  const { data: members, isLoading: membersLoading } = useInstitutionMembers(institutionId);

  const inviteMember = useInviteInstitutionMember();
  const updateRole = useUpdateInstitutionMemberRole();
  const removeMember = useRemoveInstitutionMember();
  const { toast } = useToast();

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member">("member");

  const isAdmin = profile?.account_type === 'institution_admin' || members?.some(m => m.user_id === user?.id && m.role === 'admin');

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!institutionId || !inviteEmail) return;

    try {
      await inviteMember.mutateAsync({
        institution_id: institutionId,
        invited_email: inviteEmail,
        role: inviteRole
      });
      toast({ title: "Invitation sent", description: `Invited ${inviteEmail} as ${inviteRole}` });
      setInviteEmail("");
    } catch (err: any) {
      toast({ title: "Failed to invite", description: err.message, variant: "destructive" });
    }
  };

  const handleRoleChange = async (memberId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'member' : 'admin';
    try {
      await updateRole.mutateAsync({ id: memberId, role: newRole });
      toast({ title: "Role updated", description: `Role changed to ${newRole}` });
    } catch (err: any) {
      toast({ title: "Update failed", description: err.message, variant: "destructive" });
    }
  };

  const handleRemove = async (memberId: string) => {
    if (!window.confirm("Are you sure you want to remove this member?")) return;
    try {
      await removeMember.mutateAsync(memberId);
      toast({ title: "Member removed" });
    } catch (err: any) {
      toast({ title: "Removal failed", description: err.message, variant: "destructive" });
    }
  };

  if (profileLoading || instLoading || membersLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Skeleton className="h-10 w-64 mb-12" />
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }

  if (!isAdmin || !institutionId) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-3xl text-center">
        <Card className="p-12 border-dashed border-2">
          <h2 className="text-2xl font-serif text-primary mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You do not have administrative access to an institution.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl animate-in fade-in duration-700">
      <div className="mb-10">
        <h1 className="text-3xl font-serif text-primary mb-2">{institution?.name}</h1>
        <p className="text-muted-foreground capitalize">
          {institution?.kind} • {institution?.city}, {institution?.country}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Members</CardTitle>
              <CardDescription>Manage users associated with your institution.</CardDescription>
            </CardHeader>
            <CardContent>
              {members?.length === 0 ? (
                <p className="text-muted-foreground text-sm">No members found.</p>
              ) : (
                <div className="space-y-4">
                  {members?.map((m) => (
                    <div key={m.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/50">
                      <div>
                        <div className="font-medium">{m.profiles?.full_name || m.invited_email || 'Unknown User'}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-2 mt-1">
                          <span className="capitalize px-2 py-0.5 bg-secondary/20 rounded text-secondary-foreground">{m.role}</span>
                          <span className={`capitalize ${m.status === 'pending' ? 'text-yellow-600' : 'text-green-600'}`}>
                            • {m.status}
                          </span>
                        </div>
                      </div>
                      
                      {m.user_id !== user?.id && (
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleRoleChange(m.id, m.role)}>
                            Make {m.role === 'admin' ? 'Member' : 'Admin'}
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleRemove(m.id)}>
                            Remove
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>Invite Member</CardTitle>
              <CardDescription>Send an email invitation to join your institution.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleInvite} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="inviteEmail">Email Address</Label>
                  <Input 
                    id="inviteEmail" 
                    type="email" 
                    value={inviteEmail} 
                    onChange={(e) => setInviteEmail(e.target.value)} 
                    placeholder="colleague@example.com" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="inviteRole">Role</Label>
                  <Select value={inviteRole} onValueChange={(v: "admin" | "member") => setInviteRole(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="member">Member</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full" disabled={inviteMember.isPending}>
                  {inviteMember.isPending ? "Sending..." : "Send Invitation"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
