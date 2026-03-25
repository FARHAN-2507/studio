
"use client";

import React from "react";
import { Cpu, Globe, Database, Network, Terminal, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AnalyzeProjectTechStackOutput } from "@/ai/flows/analyze-project-tech-stack-flow";

export function TechStackCard({ data }: { data: AnalyzeProjectTechStackOutput }) {
  return (
    <div className="w-full animate-in fade-in zoom-in duration-500">
      <div className="glass-card rounded-3xl p-8 overflow-hidden relative">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl -mr-16 -mt-16 rounded-full" />
        
        <div className="flex items-start justify-between mb-8">
          <div className="space-y-1">
            <h3 className="text-sm font-mono text-primary uppercase tracking-widest">Detected Stack</h3>
            <h2 className="text-4xl font-bold font-headline">{data.framework !== "None detected" ? data.framework : data.language}</h2>
          </div>
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center">
            <Globe className="w-8 h-8 text-primary" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Terminal className="w-4 h-4" />
              <span className="text-sm font-medium">Core Environment</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="px-3 py-1 text-sm bg-white/5 border-white/10">{data.language}</Badge>
              {data.framework !== "None detected" && (
                <Badge variant="secondary" className="px-3 py-1 text-sm bg-primary/10 text-primary border-primary/20">{data.framework}</Badge>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Database className="w-4 h-4" />
              <span className="text-sm font-medium">Persistence</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="px-3 py-1 text-sm border-white/10">{data.database}</Badge>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Network className="w-4 h-4" />
              <span className="text-sm font-medium">Networking</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.portHints.map(port => (
                <Badge key={port} variant="secondary" className="px-3 py-1 text-sm bg-secondary/10 text-secondary border-secondary/20">
                  Port {port}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Info className="w-4 h-4" />
              <span className="text-sm font-medium">Project Health</span>
            </div>
            <div className="text-sm text-foreground/80 leading-relaxed italic">
              "{data.summary.slice(0, 100)}..."
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
