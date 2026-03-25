'use client';

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Rocket, 
  Mail, 
  Lock, 
  Loader2, 
  ArrowLeft,
  Ship,
  Github
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth, useUser } from "@/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GithubAuthProvider } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

export default function AuthPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Redirect if already logged in
  useEffect(() => {
    if (user && !isUserLoading) {
      router.push("/");
    }
  }, [user, isUserLoading, router]);

  const handleEmailAuth = async (mode: "login" | "signup") => {
    if (!auth || !email || !password) {
      toast({
        variant: "destructive",
        title: "Input Required",
        description: "Please enter both email and password."
      });
      return;
    }

    setLoading(true);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Welcome back!", description: "Successfully signed in." });
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        toast({ title: "Account created!", description: "Welcome to DockerForge." });
      }
      router.push("/");
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "Authentication Error", 
        description: error.message || "Failed to authenticate." 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGithubSignIn = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const provider = new GithubAuthProvider();
      await signInWithPopup(auth, provider);
      toast({ title: "Success", description: "Signed in with GitHub." });
      router.push("/");
    } catch (error: any) {
      toast({ 
        variant: "destructive", 
        title: "GitHub Error", 
        description: error.message 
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

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 blur-[120px] rounded-full -z-10 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 blur-[120px] rounded-full -z-10 animate-pulse delay-1000" />

      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center space-y-4">
          <Link href="/" className="flex items-center gap-2 group transition-all">
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
              <Ship className="text-white w-7 h-7" />
            </div>
            <span className="text-3xl font-black tracking-tighter font-headline">
              DOCKER<span className="text-primary">FORGE</span>
            </span>
          </Link>
          <h1 className="text-xl font-medium text-muted-foreground">Ready to containerize your vision?</h1>
        </div>

        <Card className="glass-card border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <CardHeader className="space-y-1 text-center pb-2">
            <CardTitle className="text-2xl font-black font-headline">JOIN THE <span className="text-primary">FORGE</span></CardTitle>
            <CardDescription>
              Access professional-grade Docker environments.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full mt-4">
              <TabsList className="grid w-full grid-cols-2 bg-white/5 rounded-xl h-12 p-1">
                <TabsTrigger value="login" className="rounded-lg">Log In</TabsTrigger>
                <TabsTrigger value="signup" className="rounded-lg">Sign Up</TabsTrigger>
              </TabsList>
              
              <div className="space-y-4 pt-6">
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      type="email" 
                      placeholder="dev@example.com" 
                      className="pl-10 h-11 bg-white/5 border-white/10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="password" 
                      type="password" 
                      className="pl-10 h-11 bg-white/5 border-white/10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>
                
                <TabsContent value="login" className="mt-4">
                  <Button 
                    className="w-full h-11 bg-primary hover:bg-primary/90 rounded-xl font-bold shadow-lg shadow-primary/20"
                    onClick={() => handleEmailAuth("login")}
                    disabled={loading}
                  >
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Sign In
                  </Button>
                </TabsContent>
                <TabsContent value="signup" className="mt-4">
                  <Button 
                    className="w-full h-11 bg-secondary text-black hover:bg-secondary/90 rounded-xl font-bold"
                    onClick={() => handleEmailAuth("signup")}
                    disabled={loading}
                  >
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Account
                  </Button>
                </TabsContent>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  className="w-full h-11 rounded-xl border-white/10 hover:bg-white/5 gap-3"
                  onClick={handleGithubSignIn}
                  disabled={loading}
                >
                  <Github className="w-5 h-5" />
                  GitHub
                </Button>
              </div>
            </Tabs>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary transition-colors gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to landing page
          </Link>
        </div>
      </div>
    </div>
  );
}
