
"use client";

import React, { useEffect, useState, useRef } from "react";
import { Terminal, Shield, CheckCircle2, AlertCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const mockLogSequence = [
  "[1/4] STEP 1/12: FROM node:20-alpine AS base",
  "base: Pulling from library/node",
  "base: Digest: sha256:4f0c8...",
  "base: Status: Downloaded newer image for node:20-alpine",
  "[2/4] STEP 2/12: WORKDIR /app",
  "[2/4] STEP 3/12: COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./",
  "[3/4] STEP 4/12: RUN npm ci",
  "added 842 packages, and audited 843 packages in 12s",
  "found 0 vulnerabilities",
  "[3/4] STEP 5/12: COPY . .",
  "[4/4] STEP 6/12: RUN npm run build",
  "> docker-forge@0.1.0 build",
  "> next build",
  "▲ Next.js 15.0.0",
  "Creating an optimized production build...",
  "Compiled successfully",
  "Route (app)                              Size     First Load JS",
  "┌ ○ /                                    5.13 kB        84.1 kB",
  "└ ○ /_not-found                          871 B          81.2 kB",
  "+ First Load JS shared by all            78.3 kB",
  "  ├ chunks/main-app-3286f807279c15e8.js  54.3 kB",
  "  ├ chunks/814-38703a83f80c6c4c.js       22.7 kB",
  "  └ chunks/webpack-69bfa2127118a803.js   1.24 kB",
  "○  (Static)  prerendered as static content",
  "STEP 12/12: EXPOSE 3000",
  "Successfully built image dockerforge:latest",
];

export function BuildLogs() {
  const [logs, setLogs] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentIndex < mockLogSequence.length) {
      const timer = setTimeout(() => {
        setLogs((prev) => [...prev, mockLogSequence[currentIndex]]);
        setCurrentIndex((prev) => prev + 1);
      }, Math.random() * 400 + 100);
      return () => clearTimeout(timer);
    }
  }, [currentIndex]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  return (
    <div className="w-full glass-card rounded-2xl overflow-hidden flex flex-col h-[400px]">
      <div className="bg-white/5 border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-primary" />
          <span className="text-sm font-mono font-medium">Build Engine Logs</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-green-400">
            <Shield className="w-3 h-3" />
            <span>Secure Build</span>
          </div>
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        </div>
      </div>
      <ScrollArea className="flex-1 p-6 font-code text-xs">
        <div className="space-y-1">
          {logs.map((log, i) => (
            <div key={i} className="flex gap-3">
              <span className="text-muted-foreground select-none opacity-30">{(i + 1).toString().padStart(2, '0')}</span>
              <span className={log.startsWith('[') ? "text-primary font-bold" : "text-foreground/80"}>
                {log}
              </span>
            </div>
          ))}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>
      {currentIndex === mockLogSequence.length && (
        <div className="bg-secondary/10 border-t border-secondary/20 px-6 py-3 flex items-center gap-3 animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5 text-secondary" />
          <span className="text-sm font-bold text-secondary">Image creation finalized successfully.</span>
        </div>
      )}
    </div>
  );
}
