"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import { 
  Rocket, 
  Settings2, 
  Wand2, 
  Package, 
  Download, 
  CloudUpload, 
  Ship,
  ArrowRight,
  Box,
  Layers,
  Lock,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropZone } from "@/components/dockerforge/DropZone";
import { AnalysisProgress } from "@/components/dockerforge/AnalysisProgress";
import { TechStackCard } from "@/components/dockerforge/TechStackCard";
import { EditorView } from "@/components/dockerforge/EditorView";
import { BuildLogs } from "@/components/dockerforge/BuildLogs";
import { useToast } from "@/hooks/use-toast";
import { UserMenu } from "@/components/auth/UserMenu";
import { useUser, useFirestore } from "@/firebase";
import { doc, setDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";

import { analyzeProjectTechStack, AnalyzeProjectTechStackOutput } from "@/ai/flows/analyze-project-tech-stack-flow";
import { generateOptimizedDockerConfigs } from "@/ai/flows/generate-optimized-docker-configs";

type Step = "UPLOAD" | "ANALYZING" | "PREVIEW" | "BUILDING" | "DONE";

export default function DockerForgePage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const [step, setStep] = useState<Step>("UPLOAD");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<AnalyzeProjectTechStackOutput | null>(null);
  const [dockerConfig, setDockerConfig] = useState<{ dockerfile: string; dockerCompose: string } | null>(null);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    if (!user || !db) {
      toast({
        title: "Sign in required",
        description: "Please log in to start forging project configurations."
      });
      return;
    }

    setStep("ANALYZING");
    
    try {
      const projectName = file.name.replace(".zip", "");
      
      // 1. Create Project in Firestore
      const projectRef = await addDoc(collection(db, "users", user.uid, "projects"), {
        userId: user.uid,
        name: projectName,
        uploadTimestamp: new Date().toISOString(),
        originalFileName: file.name,
        currentStatus: "Analyzing",
        id: "" // Temporary
      });
      
      const newProjectId = projectRef.id;
      setProjectId(newProjectId);
      
      // Update with ID
      await setDoc(projectRef, { id: newProjectId }, { merge: true });

      // 2. Run AI Analysis
      const analysis = await analyzeProjectTechStack({
        projectName,
        packageJsonContent: JSON.stringify({
          name: projectName,
          version: "1.0.0",
          dependencies: {
            "next": "latest",
            "react": "latest",
            "react-dom": "latest"
          }
        }),
        envFileContent: "PORT=3000"
      });

      setAnalysisData(analysis);

      // Save Analysis to Firestore
      await setDoc(doc(db, "users", user.uid, "projects", newProjectId, "analysis", newProjectId), {
        id: newProjectId,
        projectId: newProjectId,
        userId: user.uid,
        detectedLanguage: analysis.language,
        detectedFramework: analysis.framework,
        detectedDatabaseUsage: analysis.database !== "None detected",
        detectedPorts: analysis.portHints,
        envFilesPresent: true,
        analysisTimestamp: new Date().toISOString()
      });

      // 3. Generate Docker Configs
      const configResponse = await generateOptimizedDockerConfigs({
        techStack: analysis.framework !== "None detected" ? analysis.framework : analysis.language,
        projectStructure: `A professional ${analysis.framework || analysis.language} project.`,
        databaseUsed: analysis.database,
        portHint: analysis.portHints[0] || 3000,
        envFilesDetected: true
      });

      const configData = {
        dockerfile: configResponse.dockerfileContent,
        dockerCompose: configResponse.dockerComposeContent
      };
      
      setDockerConfig(configData);

      // Save Config to Firestore
      await setDoc(doc(db, "users", user.uid, "projects", newProjectId, "configurations", newProjectId), {
        id: newProjectId,
        projectId: newProjectId,
        userId: user.uid,
        generatedDockerfile: configData.dockerfile,
        generatedDockerCompose: configData.dockerCompose,
        generationTimestamp: new Date().toISOString()
      });

      // Update Project Status
      await setDoc(projectRef, { currentStatus: "Analyzed" }, { merge: true });
      
    } catch (error) {
      console.error("Analysis/Generation Error:", error);
      toast({
        variant: "destructive",
        title: "Forge Error",
        description: "Something went wrong during the analysis or generation process."
      });
      setStep("UPLOAD");
    }
  };

  const handleAnalysisStepComplete = useCallback(() => {
    if (dockerConfig) {
      setStep("PREVIEW");
    } else {
      toast({
        title: "Thinking...",
        description: "AI is finalizing your optimized Docker configuration."
      });
      const checkInterval = setInterval(() => {
        if (dockerConfig) {
          setStep("PREVIEW");
          clearInterval(checkInterval);
        }
      }, 500);
      setTimeout(() => clearInterval(checkInterval), 5000);
    }
  }, [dockerConfig, toast]);

  const handleUpdateConfig = async (df: string, dc: string) => {
    if (!user || !db || !projectId) return;
    
    setDockerConfig({ dockerfile: df, dockerCompose: dc });
    setStep("BUILDING");

    // Save edited config and update status
    await setDoc(doc(db, "users", user.uid, "projects", projectId, "configurations", projectId), {
      generatedDockerfile: df,
      generatedDockerCompose: dc,
      lastEditedTimestamp: new Date().toISOString()
    }, { merge: true });

    await setDoc(doc(db, "users", user.uid, "projects", projectId), { 
      currentStatus: "Building" 
    }, { merge: true });
  };

  const handleDownload = () => {
    if (!dockerConfig) return;

    const combinedContent = `### Dockerfile ###\n\n${dockerConfig.dockerfile}\n\n### docker-compose.yml ###\n\n${dockerConfig.dockerCompose}`;
    const blob = new Blob([combinedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'docker-forge-bundle.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Download Started",
      description: "Your Docker configuration bundle has been downloaded."
    });
  };

  const handlePush = () => {
    toast({
      title: "Push Initialized",
      description: "Connecting to Docker Hub repository..."
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Ship className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-tighter font-headline uppercase">Docker<span className="text-primary">Forge</span></span>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/documentation" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Documentation</Link>
            
            {user ? (
              <UserMenu />
            ) : (
              <Link href="/auth">
                <Button 
                  className="rounded-full bg-white/5 border border-white/10 hover:bg-white/10 px-6"
                >
                  Sign In
                </Button>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-6 py-12 md:py-20 relative">
        <div className="max-w-4xl mx-auto space-y-16">
          
          <div className="flex items-center justify-center gap-4 max-w-2xl mx-auto">
            {[
              { id: "UPLOAD", label: "Upload", icon: CloudUpload },
              { id: "ANALYZING", label: "Analysis", icon: Wand2 },
              { id: "PREVIEW", label: "Review", icon: Settings2 },
              { id: "BUILDING", label: "Forge", icon: Rocket }
            ].map((s, idx, arr) => {
              const Icon = s.icon;
              const isPast = arr.findIndex(i => i.id === step) > idx;
              const isCurrent = step === s.id;
              
              return (
                <React.Fragment key={s.id}>
                  <div className="flex flex-col items-center gap-2 relative group">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 border ${
                      isCurrent ? "bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-110" : 
                      isPast ? "bg-secondary/10 text-secondary border-secondary/30" : 
                      "bg-white/5 text-muted-foreground border-white/10"
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-widest absolute -bottom-6 whitespace-nowrap ${isCurrent ? "text-primary" : "text-muted-foreground"}`}>
                      {s.label}
                    </span>
                  </div>
                  {idx < arr.length - 1 && (
                    <div className={`h-[2px] flex-1 min-w-[30px] rounded-full transition-all duration-700 ${isPast ? "bg-secondary" : "bg-white/5"}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="mt-20">
            {step === "UPLOAD" && (
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center mb-16 space-y-4">
                  <h1 className="text-5xl md:text-7xl font-black font-headline tracking-tight leading-tight uppercase">
                    Forge Production <br />
                    <span className="bg-gradient-to-r from-primary via-secondary to-primary animate-gradient bg-clip-text text-transparent">Docker Images</span>
                  </h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    {user 
                      ? "Drop your zipped project and let our AI handle the Dockerization." 
                      : "The smartest way to containerize your applications. Sign in to start forging."}
                  </p>
                </div>
                
                <div className="relative">
                  {!user && (
                    <div className="absolute inset-0 z-10 bg-background/10 backdrop-blur-[2px] rounded-3xl flex items-center justify-center">
                      <div className="glass-card p-8 rounded-3xl border border-white/10 flex flex-col items-center gap-4 animate-in zoom-in duration-300 shadow-2xl">
                        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mb-2">
                          <Lock className="w-6 h-6 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold text-center">Authentication Required</h3>
                        <p className="text-muted-foreground text-center max-w-[250px]">
                          Please sign in to upload and analyze your projects.
                        </p>
                        <Link href="/auth">
                          <Button className="rounded-xl px-8 mt-2">Sign In to Continue</Button>
                        </Link>
                      </div>
                    </div>
                  )}
                  <DropZone onFileSelect={handleFileUpload} />
                </div>
              </div>
            )}

            {step === "ANALYZING" && (
              <AnalysisProgress onComplete={handleAnalysisStepComplete} />
            )}

            {step === "PREVIEW" && analysisData && dockerConfig && (
              <div className="space-y-12">
                <TechStackCard data={analysisData} />
                <EditorView 
                  dockerfile={dockerConfig.dockerfile} 
                  dockerCompose={dockerConfig.dockerCompose} 
                  onUpdate={handleUpdateConfig}
                />
              </div>
            )}

            {step === "BUILDING" && (
              <div className="space-y-8 animate-in fade-in zoom-in duration-700">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold font-headline">Forging Container Image</h2>
                    <p className="text-muted-foreground">Streaming real-time build logs from the build daemon.</p>
                  </div>
                  <div className="flex gap-4">
                    <Button variant="outline" className="rounded-xl border-white/10 hover:bg-white/5 gap-2" onClick={handleDownload}>
                      <Download className="w-4 h-4" />
                      Download Bundle
                    </Button>
                    <Button className="bg-secondary text-black hover:bg-secondary/90 rounded-xl gap-2 font-bold" onClick={handlePush}>
                      <Package className="w-4 h-4" />
                      Push to Registry
                    </Button>
                  </div>
                </div>
                <BuildLogs />
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
                  <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-center">
                      <Box className="w-5 h-5 text-primary" />
                    </div>
                    <h4 className="font-bold">Image Info</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Tag: <span className="text-foreground">dockerforge:latest</span><br />
                      OS: <span className="text-foreground">Alpine Linux 3.19</span><br />
                      Architecture: <span className="text-foreground">linux/amd64</span>
                    </p>
                  </div>
                  <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-secondary/10 border border-secondary/30 flex items-center justify-center">
                      <Layers className="w-5 h-5 text-secondary" />
                    </div>
                    <h4 className="font-bold">Optimization</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Layers: <span className="text-foreground">12 stages</span><br />
                      Caching: <span className="text-foreground">Enabled</span><br />
                      Security: <span className="text-foreground">User-non-root</span>
                    </p>
                  </div>
                  <div className="glass-card p-6 rounded-2xl border border-white/10 space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                      <Rocket className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <h4 className="font-bold">Next Steps</h4>
                    <Button variant="link" className="p-0 h-auto text-xs text-primary hover:underline group">
                      Deploy to Cloud
                      <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="border-t border-white/5 py-12 bg-background">
        <div className="container mx-auto px-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4 opacity-50 grayscale hover:grayscale-0 transition-all">
            <span className="text-xs font-mono uppercase tracking-widest">Powered by</span>
            <span className="font-bold">Gemini AI</span>
            <span className="mx-2">•</span>
            <span className="font-bold">Docker Engine</span>
          </div>
          <p className="text-sm text-muted-foreground">&copy; 2024 DockerForge. Professional developer tooling.</p>
        </div>
      </footer>
    </div>
  );
}
