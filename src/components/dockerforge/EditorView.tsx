
"use client";

import React, { useState } from "react";
import { Copy, Check, Download, Box, Layers, Save } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface EditorViewProps {
  dockerfile: string;
  dockerCompose: string;
  onUpdate: (dockerfile: string, dockerCompose: string) => void;
}

export function EditorView({ dockerfile, dockerCompose, onUpdate }: EditorViewProps) {
  const [dfContent, setDfContent] = useState(dockerfile);
  const [dcContent, setDcContent] = useState(dockerCompose);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in slide-in-from-right-8 duration-500">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold font-headline">Review Configurations</h2>
          <p className="text-sm text-muted-foreground">Generated optimized Docker environment files.</p>
        </div>
        <Button 
          onClick={() => onUpdate(dfContent, dcContent)}
          className="bg-primary hover:bg-primary/90 rounded-xl"
        >
          <Save className="w-4 h-4 mr-2" />
          Confirm & Forge
        </Button>
      </div>

      <Tabs defaultValue="dockerfile" className="w-full">
        <div className="flex items-center justify-between mb-4">
          <TabsList className="bg-white/5 border border-white/10 p-1 h-12 rounded-2xl">
            <TabsTrigger value="dockerfile" className="rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all gap-2">
              <Box className="w-4 h-4" />
              Dockerfile
            </TabsTrigger>
            <TabsTrigger value="compose" className="rounded-xl data-[state=active]:bg-secondary data-[state=active]:text-black transition-all gap-2">
              <Layers className="w-4 h-4" />
              docker-compose.yml
            </TabsTrigger>
          </TabsList>
          
          <Button variant="ghost" size="sm" onClick={() => copyToClipboard(dfContent)} className="text-muted-foreground hover:text-foreground">
            {copied ? <Check className="w-4 h-4 mr-2 text-green-400" /> : <Copy className="w-4 h-4 mr-2" />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <TabsContent value="dockerfile" className="mt-0 ring-0 focus-visible:ring-0">
          <div className="relative glass-card rounded-2xl overflow-hidden border border-white/10">
            <div className="absolute top-0 left-0 right-0 h-10 bg-white/5 border-b border-white/5 flex items-center px-4">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                <div className="w-3 h-3 rounded-full bg-green-500/50" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground ml-4">Dockerfile • Read Optimized</span>
            </div>
            <Textarea
              value={dfContent}
              onChange={(e) => setDfContent(e.target.value)}
              className="min-h-[450px] pt-12 pb-6 px-6 font-code text-sm bg-transparent border-none focus-visible:ring-0 resize-none leading-relaxed text-blue-100"
              spellCheck={false}
            />
          </div>
        </TabsContent>

        <TabsContent value="compose" className="mt-0 ring-0 focus-visible:ring-0">
          <div className="relative glass-card rounded-2xl overflow-hidden border border-white/10">
            <div className="absolute top-0 left-0 right-0 h-10 bg-white/5 border-b border-white/5 flex items-center px-4">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/50" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                <div className="w-3 h-3 rounded-full bg-green-500/50" />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground ml-4">docker-compose.yml • Multi-Service Ready</span>
            </div>
            <Textarea
              value={dcContent}
              onChange={(e) => setDcContent(e.target.value)}
              className="min-h-[450px] pt-12 pb-6 px-6 font-code text-sm bg-transparent border-none focus-visible:ring-0 resize-none leading-relaxed text-sky-100"
              spellCheck={false}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
