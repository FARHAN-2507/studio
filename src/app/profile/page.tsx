
'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  Ship, 
  ArrowLeft, 
  User, 
  Mail, 
  ShieldCheck, 
  Loader2, 
  Save,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useAuth } from "@/firebase";
import { updateProfile } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push("/auth");
    }
    if (user) {
      setDisplayName(user.displayName || "");
    }
  }, [user, isUserLoading, router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      await updateProfile(user, {
        displayName: displayName
      });
      toast({
        title: "Profile updated",
        description: "Your changes have been saved successfully."
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error.message || "Could not update profile."
      });
    } finally {
      setLoading(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Ship className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-tighter font-headline uppercase">Docker<span className="text-primary">Forge</span></span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-12 flex justify-center">
        <div className="w-full max-w-2xl space-y-8">
          <div className="space-y-2">
            <h1 className="text-4xl font-black font-headline tracking-tight uppercase">Manage <span className="text-primary">Profile</span></h1>
            <p className="text-muted-foreground">Update your personal information and account settings.</p>
          </div>

          <Card className="glass-card border-white/10 rounded-3xl overflow-hidden shadow-2xl">
            <CardHeader className="flex flex-row items-center gap-6 pb-8 border-b border-white/5">
              <Avatar className="h-20 w-20 border-2 border-primary/20">
                <AvatarImage src={user.photoURL || ""} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-black">
                  {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <CardTitle className="text-2xl font-bold uppercase">{user.displayName || "Developer"}</CardTitle>
                <CardDescription className="flex items-center gap-2">
                  <Mail className="w-3 h-3" />
                  {user.email}
                </CardDescription>
                <Badge variant="secondary" className="bg-green-400/10 text-green-400 border-green-400/20 text-[10px] py-0">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Verified Account
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-8">
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="displayName">Public Display Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="displayName" 
                      placeholder="e.g. John Doe" 
                      className="pl-10 h-11 bg-white/5 border-white/10"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">This is how other users will see your name in the Forge.</p>
                </div>

                <div className="space-y-2 opacity-50 cursor-not-allowed">
                  <Label htmlFor="email-readonly">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="email-readonly" 
                      type="email" 
                      value={user.email || ""} 
                      disabled 
                      className="pl-10 h-11 bg-white/5 border-white/10 cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">Email address cannot be changed for verified security accounts.</p>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-12 rounded-xl font-bold gap-2"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="glass-card border-destructive/20 bg-destructive/5 rounded-3xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-bold uppercase text-destructive">Danger Zone</CardTitle>
              <CardDescription>
                Irreversible actions for your account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold">Delete Account</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Permanently delete your profile and all forged projects. This action cannot be undone.
                  </p>
                </div>
                <Button variant="destructive" size="sm" className="rounded-xl gap-2 h-10 px-6 font-bold">
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <footer className="border-t border-white/5 py-8 bg-background">
        <div className="container mx-auto px-6 text-center">
          <p className="text-xs text-muted-foreground">&copy; 2024 DockerForge. Account Management.</p>
        </div>
      </footer>
    </div>
  );
}

function Badge({ children, variant, className }: { children: React.ReactNode, variant?: any, className?: string }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${className}`}>
      {children}
    </span>
  );
}
