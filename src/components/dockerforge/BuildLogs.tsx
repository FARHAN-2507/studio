"use client";

import React, { useEffect, useState, useRef } from "react";
import { Terminal, CheckCircle2, Loader2, Cloud, Key, Github, GitBranch, Upload } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const mockBuildLogs = [
  "[1/4] STEP 1/12: FROM node:20-alpine AS base",
  "base: Status: Downloaded newer image for node:20-alpine",
  "[2/4] STEP 2/12: WORKDIR /app",
  "[2/4] STEP 4/12: RUN npm ci",
  "added 842 packages in 12s",
  "[3/4] STEP 5/12: COPY . .",
  "[4/4] STEP 6/12: RUN npm run build",
  "Compiled successfully",
  "Successfully built image dockerforge:latest",
];

const mockPushLogs = [
  "Preparing to push to Docker Hub...",
  "Pushing layer 4f0c8... [OK]",
  "Pushing layer 3286f... [OK]",
  "Pushed successfully to docker.io/registry/project:latest",
  "Registry verification complete.",
];

interface BuildLogsProps {
  status: string;
  username?: string;
  githubUser?: string;
  githubRepo?: string;
}

export function BuildLogs({ status, username, githubUser, githubRepo }: BuildLogsProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [phase, setPhase] = useState<"BUILD" | "LOGIN" | "PUSH" | "GH_LOGIN" | "GH_PUSH">("BUILD");
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loginLogs = [
    `Authenticating as ${username || 'anonymous'} with Docker Hub...`,
    `docker login -u ${username || 'user'} -p **********`,
    "Login Succeeded",
  ];

  const githubLoginLogs = [
    `Authenticating as ${githubUser || 'anonymous'} with GitHub...`,
    "Validating Personal Access Token...",
    "Authentication Successful.",
  ];

  const githubPushLogs = [
    `Initializing Git repository in /tmp/forge-project...`,
    `Creating remote repository: ${githubUser}/${githubRepo || 'new-project'}`,
    "git add .",
    "git commit -m 'Initial commit from DockerForge'",
    `git push origin main`,
    "Delta compression using up to 8 threads",
    `To github.com:${githubUser}/${githubRepo || 'new-project'}.git`,
    " * [new branch]      main -> main",
    "Source code and Docker configs pushed successfully.",
  ];

  useEffect(() => {
    let currentPhaseLogs = mockBuildLogs;
    if (phase === "LOGIN") currentPhaseLogs = loginLogs;
    if (phase === "PUSH") currentPhaseLogs = mockPushLogs;
    if (phase === "GH_LOGIN") currentPhaseLogs = githubLoginLogs;
    if (phase === "GH_PUSH") currentPhaseLogs = githubPushLogs;

    if (currentIndex < currentPhaseLogs.length) {
      const timer = setTimeout(() => {
        setLogs((prev) => [...prev, currentPhaseLogs[currentIndex]]);
        setCurrentIndex((prev) => prev + 1);
      }, Math.random() * 300 + 100);
      return () => clearTimeout(timer);
    } else {
      if (phase === "BUILD") {
        setTimeout(() => { setPhase("LOGIN"); setCurrentIndex(0); }, 1000);
      } else if (phase === "LOGIN") {
        setTimeout(() => { setPhase("PUSH"); setCurrentIndex(0); }, 1000);
      } else if (phase === "PUSH") {
        setTimeout(() => { setPhase("GH_LOGIN"); setCurrentIndex(0); }, 1000);
      } else if (phase === "GH_LOGIN") {
        setTimeout(() => { setPhase("GH_PUSH"); setCurrentIndex(0); }, 1000);
      }
    }
  }, [currentIndex, phase, username, githubUser, githubRepo]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  const getPhaseIcon = () => {
    if (phase === "BUILD") return <Terminal className="w-4 h-4 text-primary" />;
    if (phase === "LOGIN") return <Key className="w-4 h-4 text-yellow-400" />;
    if (phase === "PUSH") return <Cloud className="w-4 h-4 text-blue-400" />;
    if (phase === "GH_LOGIN") return <Github className="w-4 h-4 text-white" />;
    return <Upload className="w-4 h-4 text-green-400" />;
  };

  return (
    <div className="w-full glass-card rounded-2xl overflow-hidden flex flex-col h-[400px]">
      <div className="bg-white/5 border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {getPhaseIcon()}
          <span className="text-sm font-mono font-medium uppercase">{phase.replace("_", " ")} Phase</span>
        </div>
        <div className="flex items-center gap-2">
          {status !== "Live" && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />}
          <div className={`w-2 h-2 rounded-full ${status === "Live" ? "bg-green-500" : "bg-primary animate-pulse"}`} />
        </div>
      </div>
      <ScrollArea className="flex-1 p-6 font-code text-xs">
        <div className="space-y-1">
          {logs.map((log, i) => (
            <div key={i} className="flex gap-3">
              <span className="text-muted-foreground select-none opacity-30">{(i + 1).toString().padStart(2, '0')}</span>
              <span className={log.includes("STEP") || log.includes("Phase") || log.includes("Succeeded") || log.includes("Successful") ? "text-primary font-bold" : "text-foreground/80"}>
                {log}
              </span>
            </div>
          ))}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>
      {status === "Live" && (
        <div className="bg-secondary/10 border-t border-secondary/20 px-6 py-3 flex items-center gap-3 animate-in slide-in-from-bottom-2">
          <CheckCircle2 className="w-5 h-5 text-secondary" />
          <span className="text-sm font-bold text-secondary uppercase tracking-tight">Forge Complete. Pushed to Docker Hub and GitHub.</span>
        </div>
      )}
    </div>
  );
}
