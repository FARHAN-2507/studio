
"use client";

import React, { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Github, Mail, Lock, Loader2 } from "lucide-react";
import { useAuth } from "@/firebase";
import { signInWithPopup, GithubAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";

interface AuthModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthModal({ isOpen, onOpenChange }: AuthModalProps) {
  const auth = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleGithubSignIn = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const provider = new GithubAuthProvider();
      await signInWithPopup(auth, provider);
      onOpenChange(false);
      toast({ title: "Welcome to DockerForge!", description: "Successfully signed in with GitHub." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Sign-in Failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (mode: "login" | "signup") => {
    if (!auth || !email || !password) return;
    setLoading(true);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Welcome back!", description: "Successfully signed in." });
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        toast({ title: "Account created!", description: "Welcome to DockerForge." });
      }
      onOpenChange(false);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Authentication Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] bg-card border-white/10 rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black font-headline text-center">JOIN THE <span className="text-primary">FORGE</span></DialogTitle>
          <DialogDescription className="text-center">
            Sign in to start creating production-ready Docker environments.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-4">
          <Button 
            variant="outline" 
            className="w-full h-12 rounded-xl border-white/10 hover:bg-white/5 gap-3"
            onClick={handleGithubSignIn}
            disabled={loading}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Github className="w-5 h-5" />}
            Continue with GitHub
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or with email</span>
            </div>
          </div>

          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/5 rounded-xl h-12 p-1">
              <TabsTrigger value="login" className="rounded-lg">Log In</TabsTrigger>
              <TabsTrigger value="signup" className="rounded-lg">Sign Up</TabsTrigger>
            </TabsList>
            
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="name@company.com" 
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
              
              <TabsContent value="login">
                <Button 
                  className="w-full h-11 bg-primary hover:bg-primary/90 rounded-xl font-bold"
                  onClick={() => handleEmailAuth("login")}
                  disabled={loading}
                >
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Sign In
                </Button>
              </TabsContent>
              <TabsContent value="signup">
                <Button 
                  className="w-full h-11 bg-secondary text-black hover:bg-secondary/90 rounded-xl font-bold"
                  onClick={() => handleEmailAuth("signup")}
                  disabled={loading}
                >
                  {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Create Account
                </Button>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
