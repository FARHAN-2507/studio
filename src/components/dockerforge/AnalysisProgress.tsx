
"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Search, Cpu, Database, Network, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const steps = [
  { id: 1, label: "Scanning project structure", icon: Search },
  { id: 2, label: "Detecting core framework", icon: Cpu },
  { id: 3, label: "Identifying dependencies", icon: Database },
  { id: 4, label: "Analyzing port requirements", icon: Network },
];

export function AnalysisProgress({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500);
          return 100;
        }
        const next = prev + Math.random() * 15;
        
        // Update current step based on progress
        if (next < 25) setCurrentStep(0);
        else if (next < 50) setCurrentStep(1);
        else if (next < 75) setCurrentStep(2);
        else setCurrentStep(3);
        
        return next;
      });
    }, 600);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="w-full max-w-xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-headline bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Analyzing Project
        </h2>
        <p className="text-muted-foreground">Identifying your technology stack and requirements...</p>
      </div>

      <div className="glass-card p-8 rounded-3xl space-y-6">
        <div className="space-y-4">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = currentStep > idx || progress === 100;
            const isActive = currentStep === idx && progress < 100;

            return (
              <div
                key={step.id}
                className={cn(
                  "flex items-center gap-4 transition-all duration-300",
                  isCompleted ? "text-secondary" : isActive ? "text-primary" : "text-muted-foreground opacity-50"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border transition-all duration-500",
                  isCompleted ? "bg-secondary/10 border-secondary/30" : isActive ? "bg-primary/10 border-primary/30 animate-pulse" : "bg-white/5 border-white/10"
                )}>
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                </div>
                <span className="font-medium">{step.label}</span>
                {isActive && <Loader2 className="w-4 h-4 ml-auto animate-spin" />}
              </div>
            );
          })}
        </div>

        <div className="space-y-2 pt-4">
          <div className="flex justify-between text-xs font-mono text-muted-foreground">
            <span>PROGRESS</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>
    </div>
  );
}
