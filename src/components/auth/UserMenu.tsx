
"use client";

import React from "react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { LogOut, User, Settings, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function UserMenu() {
  const { user } = useUser();
  const auth = useAuth();
  const { toast } = useToast();

  if (!user) return null;

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      toast({ title: "Signed out", description: "Come back soon!" });
    } catch (error) {
      console.error("Sign out error", error);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 border border-white/10">
          <Avatar className="h-full w-full">
            <AvatarImage src={user.photoURL || ""} alt={user.displayName || "User"} />
            <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
              {user.displayName?.[0] || user.email?.[0]?.toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56 bg-card border-white/10 rounded-2xl" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-bold leading-none">{user.displayName || "Developer"}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/5" />
        <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer">
          <User className="w-4 h-4" /> Profile
        </DropdownMenuItem>
        <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer">
          <Settings className="w-4 h-4" /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer">
          <CreditCard className="w-4 h-4" /> Billing
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-white/5" />
        <DropdownMenuItem className="rounded-lg gap-2 text-destructive focus:text-destructive cursor-pointer" onClick={handleSignOut}>
          <LogOut className="w-4 h-4" /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
