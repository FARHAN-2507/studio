
'use client';

import React from "react";
import Link from "next/link";
import { 
  Ship, 
  ArrowLeft, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  Layers, 
  FileCode, 
  Terminal,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function DocumentationPage() {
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
              Back to Forge
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-12 md:py-20 max-w-4xl">
        <div className="space-y-12">
          {/* Hero Section */}
          <div className="space-y-4">
            <h1 className="text-5xl font-black font-headline tracking-tight uppercase">
              Understanding <span className="text-primary">DockerForge</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              DockerForge is an AI-powered infrastructure automation platform designed to bridge the gap between application code and containerized deployment.
            </p>
          </div>

          {/* Key Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                title: "Intelligent Analysis",
                description: "Our AI automatically detects your language, framework, and dependencies from your project files.",
                icon: Cpu,
                color: "text-primary"
              },
              {
                title: "Optimized Generation",
                description: "Generates multi-stage Dockerfiles that prioritize security, small image sizes, and layer caching.",
                icon: Layers,
                color: "text-secondary"
              },
              {
                title: "Security by Default",
                description: "Implements non-root user patterns and removes build-time secrets from final images automatically.",
                icon: ShieldCheck,
                color: "text-green-400"
              },
              {
                title: "Real-time Validation",
                description: "Simulate and review the build process with live logs before committing to a registry.",
                icon: Zap,
                color: "text-yellow-400"
              }
            ].map((feature, idx) => (
              <Card key={idx} className="glass-card border-white/10 rounded-3xl overflow-hidden hover:border-primary/30 transition-colors">
                <CardHeader className="pb-2">
                  <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mb-2">
                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-lg font-bold uppercase">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* How it Works Section */}
          <div className="space-y-8">
            <h2 className="text-3xl font-black font-headline uppercase tracking-tight">The <span className="text-primary">Forging</span> Process</h2>
            
            <div className="space-y-4">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="step-1" className="border-white/10 px-4 glass-card rounded-2xl mb-4">
                  <AccordionTrigger className="hover:no-underline font-bold py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs">01</div>
                      PROJECT UPLOAD
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                    Simply upload a zipped version of your project repository. DockerForge accepts standard project structures for most modern frameworks including Next.js, Express, Flask, Django, Spring Boot, and more.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="step-2" className="border-white/10 px-4 glass-card rounded-2xl mb-4">
                  <AccordionTrigger className="hover:no-underline font-bold py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-secondary/20 text-secondary flex items-center justify-center text-xs">02</div>
                      TECH STACK ANALYSIS
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                    Our AI models scan your configuration files (like package.json, requirements.txt, or pom.xml) to understand your environment. It identifies the runtime version, port requirements, and database dependencies.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="step-3" className="border-white/10 px-4 glass-card rounded-2xl mb-4">
                  <AccordionTrigger className="hover:no-underline font-bold py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-green-400/20 text-green-400 flex items-center justify-center text-xs">03</div>
                      CONFIG GENERATION & REVIEW
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                    DockerForge generates a Dockerfile and a docker-compose.yml file. You can review and edit these files directly in our built-in code editor. We use multi-stage builds to ensure your final images are lightweight and production-ready.
                  </AccordionContent>
                </AccordionItem>

                <AccordionItem value="step-4" className="border-white/10 px-4 glass-card rounded-2xl mb-4">
                  <AccordionTrigger className="hover:no-underline font-bold py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-yellow-400/20 text-yellow-400 flex items-center justify-center text-xs">04</div>
                      BUILD & EXPORT
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed pb-6">
                    Once satisfied, initiate the forge. Watch live build logs as your image is created. You can then download the resulting image as a .tar archive or push it directly to a container registry like Docker Hub.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>

          {/* Supported Stacks Section */}
          <div className="glass-card p-8 rounded-3xl border-white/10 bg-primary/5">
            <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="space-y-4 flex-1">
                <h3 className="text-2xl font-bold uppercase tracking-tight">Production Grade <br/><span className="text-primary">Configurations</span></h3>
                <p className="text-muted-foreground text-sm">
                  Whether you're running a simple Node server or a complex microservice architecture, DockerForge provides the scaffolding you need to deploy with confidence.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <FileCode className="w-5 h-5 text-muted-foreground" />
                  <Terminal className="w-5 h-5 text-muted-foreground" />
                  <Ship className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
              <div className="w-full md:w-1/3 flex justify-center">
                <Link href="/auth">
                  <Button size="lg" className="rounded-2xl px-8 font-bold gap-2">
                    Get Started
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/5 py-12 bg-background">
        <div className="container mx-auto px-6 text-center space-y-4">
          <p className="text-sm text-muted-foreground">&copy; 2024 DockerForge. Professional developer tooling.</p>
        </div>
      </footer>
    </div>
  );
}
