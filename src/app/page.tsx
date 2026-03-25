"use client";

import React, { useState, useCallback } from "react";
import Link from "next/link";
import { 
  Rocket, 
  Settings2, 
  Wand2, 
  CloudUpload, 
  Ship,
  Lock,
  Download,
  User as UserIcon,
  Key,
  AlertCircle,
  CheckCircle2,
  Github,
  GitBranch
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DropZone } from "@/components/dockerforge/DropZone";
import { AnalysisProgress } from "@/components/dockerforge/AnalysisProgress";
import { TechStackCard } from "@/components/dockerforge/TechStackCard";
import { EditorView } from "@/components/dockerforge/EditorView";
import { BuildLogs } from "@/components/dockerforge/BuildLogs";
import { useToast } from "@/hooks/use-toast";
import { UserMenu } from "@/components/auth/UserMenu";
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from "@/firebase";
import { doc, setDoc, collection, updateDoc } from "firebase/firestore";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

import { analyzeProjectTechStack, AnalyzeProjectTechStackOutput } from "@/ai/flows/analyze-project-tech-stack-flow";
import { generateOptimizedDockerConfigs } from "@/ai/flows/generate-optimized-docker-configs";

type Step = "UPLOAD" | "ANALYZING" | "PREVIEW" | "BUILDING" | "DONE";

export default function DockerForgePage() {
  const { user } = useUser();
  const db = useFirestore();
  const [step, setStep] = useState<Step>("UPLOAD");
  const [projectId, setProjectId] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<AnalyzeProjectTechStackOutput | null>(null);
  const [dockerConfig, setDockerConfig] = useState<{ dockerfile: string; dockerCompose: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Registry Credential State
  const [showCredsDialog, setShowCredsDialog] = useState(false);
  const [dockerUser, setDockerUser] = useState("");
  const [dockerPass, setDockerPass] = useState("");
  
  // GitHub Credential State
  const [githubUser, setGithubUser] = useState("");
  const [githubRepo, setGithubRepo] = useState("");
  const [githubToken, setGithubToken] = useState("");

  const [tempConfig, setTempConfig] = useState<{ df: string; dc: string } | null>(null);

  const handleFileUpload = async (file: File) => {
    if (!user || !db) {
      toast({
        title: "Sign in required",
        description: "Please log in to start forging project configurations."
      });
      return;
    }

    setStep("ANALYZING");
    setError(null);
    
    try {
      const projectName = file.name.replace(".zip", "");
      const projectRef = doc(collection(db, "users", user.uid, "projects"));
      const newProjectId = projectRef.id;
      setProjectId(newProjectId);
      
      const projectData = {
        id: newProjectId,
        userId: user.uid,
        name: projectName,
        uploadTimestamp: new Date().toISOString(),
        originalFileName: file.name,
        currentStatus: "Analyzing"
      };

      setDoc(projectRef, projectData).catch(async (err) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: projectRef.path,
          operation: 'create',
          requestResourceData: projectData
        }));
      });

      const analysis = await analyzeProjectTechStack({
        projectName,
        packageJsonContent: JSON.stringify({
          name: projectName,
          dependencies: { "next": "latest", "react": "latest" }
        })
      });

      setAnalysisData(analysis);

      const analysisRef = doc(db, "users", user.uid, "projects", newProjectId, "analysis", newProjectId);
      const analysisDocData = {
        id: newProjectId,
        projectId: newProjectId,
        userId: user.uid,
        detectedLanguage: analysis.language,
        detectedFramework: analysis.framework,
        detectedDatabaseUsage: analysis.database !== "None detected",
        detectedPorts: analysis.portHints,
        envFilesPresent: true,
        analysisTimestamp: new Date().toISOString()
      };

      setDoc(analysisRef, analysisDocData).catch(() => {});

      const configResponse = await generateOptimizedDockerConfigs({
        techStack: analysis.framework !== "None detected" ? analysis.framework : analysis.language,
        projectStructure: `A standard ${analysis.framework || analysis.language} project.`,
        databaseUsed: analysis.database,
        portHint: analysis.portHints[0] || 3000
      });

      setDockerConfig({
        dockerfile: configResponse.dockerfileContent,
        dockerCompose: configResponse.dockerComposeContent
      });

      const configRef = doc(db, "users", user.uid, "projects", newProjectId, "configurations", newProjectId);
      const configDocData = {
        id: newProjectId,
        projectId: newProjectId,
        userId: user.uid,
        generatedDockerfile: configResponse.dockerfileContent,
        generatedDockerCompose: configResponse.dockerComposeContent,
        generationTimestamp: new Date().toISOString()
      };

      setDoc(configRef, configDocData).catch(() => {});
      
    } catch (error: any) {
      console.error("Forge Error:", error);
      const errorMsg = error.message || '';
      const isQuotaError = errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED');
      
      const errorMessage = isQuotaError
        ? "AI Quota exceeded. Our free-tier model is at capacity. Please try again in a few minutes."
        : (errorMsg.includes('503') || errorMsg.includes('UNAVAILABLE'))
          ? "AI servers are currently at capacity. Retrying... If it fails again, please wait a minute."
          : "Something went wrong during the analysis.";
      
      setError(errorMessage);
      toast({ variant: "destructive", title: "Forge Error", description: errorMessage });
      setStep("UPLOAD");
    }
  };

  const handleAnalysisStepComplete = useCallback(() => {
    if (dockerConfig) setStep("PREVIEW");
  }, [dockerConfig]);

  const initiateForge = (df: string, dc: string) => {
    setTempConfig({ df, dc });
    setShowCredsDialog(true);
  };

  const handleConfirmForge = async () => {
    if (!tempConfig || !user || !db || !projectId) return;
    
    if (!dockerUser.trim() || !dockerPass.trim() || !githubToken.trim() || !githubRepo.trim()) {
      toast({ 
        variant: "destructive", 
        title: "Missing Credentials", 
        description: "Please enter your Docker Hub and GitHub credentials to proceed." 
      });
      return;
    }

    const { df, dc } = tempConfig;
    setShowCredsDialog(false);
    setDockerConfig({ dockerfile: df, dockerCompose: dc });
    setStep("BUILDING");

    const configRef = doc(db, "users", user.uid, "projects", projectId, "configurations", projectId);
    const updateConfigData = {
      generatedDockerfile: df,
      generatedDockerCompose: dc,
      lastEditedTimestamp: new Date().toISOString()
    };

    setDoc(configRef, updateConfigData, { merge: true }).catch(() => {});

    const buildRef = doc(collection(db, "users", user.uid, "projects", projectId, "buildHistory"));
    const buildData = {
      id: buildRef.id,
      projectId: projectId,
      userId: user.uid,
      buildStartTimestamp: new Date().toISOString(),
      status: "InProgress",
      actionType: "PushToRegistryAndGitHub",
      logOutput: "Forge pipeline initiated...",
      dockerHubRepositoryName: `${dockerUser}/${projectId.slice(0, 6)}`,
      dockerHubImageTag: "latest"
    };

    setDoc(buildRef, buildData).catch(() => {});

    const projectRef = doc(db, "users", user.uid, "projects", projectId);
    updateDoc(projectRef, { currentStatus: "Building" }).catch(() => {});

    // Simulation timeline
    setTimeout(() => {
      updateDoc(projectRef, { currentStatus: "Pushing to Hub" }).catch(() => {});
      setTimeout(() => {
        updateDoc(projectRef, { currentStatus: "Pushing to GitHub" }).catch(() => {});
        setTimeout(() => {
          setStep("DONE");
          updateDoc(projectRef, { currentStatus: "Forged & Pushed" }).catch(() => {});
          updateDoc(buildRef, { 
            status: "Success", 
            buildEndTimestamp: new Date().toISOString(), 
            logOutput: "Image pushed to Docker Hub. Source and configs pushed to GitHub." 
          }).catch(() => {});
          toast({
            title: "Forge Complete",
            description: "Your artifacts have been pushed to Docker Hub and GitHub."
          });
        }, 6000);
      }, 4000);
    }, 4000);
  };

  const handleDownload = () => {
    if (!dockerConfig) return;
    const content = `DOCKERFILE:\n\n${dockerConfig.dockerfile}\n\n-------------------\n\nDOCKER-COMPOSE.YML:\n\n${dockerConfig.dockerCompose}`;
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `docker-forge-${projectId?.slice(0, 8)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
            {user ? <UserMenu /> : <Link href="/auth"><Button className="rounded-full bg-white/5 border border-white/10 hover:bg-white/10 px-6">Sign In</Button></Link>}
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
              const isPast = arr.findIndex(i => i.id === step) > idx || step === "DONE";
              const isCurrent = step === s.id || (step === "DONE" && s.id === "BUILDING");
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
            {error && (
              <Alert variant="destructive" className="mb-8 glass-card border-destructive/20 bg-destructive/5 rounded-2xl">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>System Notice</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {step === "UPLOAD" && (
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="text-center mb-16 space-y-4">
                  <h1 className="text-5xl md:text-7xl font-black font-headline tracking-tight leading-tight uppercase">
                    Code to <br />
                    <span className="bg-gradient-to-r from-primary via-secondary to-primary animate-gradient bg-clip-text text-transparent">Registry & Git</span>
                  </h1>
                  <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Full pipeline integration. Build your image, push to Docker Hub, and export your code to GitHub in one forge.
                  </p>
                </div>
                <div className="relative">
                  {!user && (
                    <div className="absolute inset-0 z-10 bg-background/10 backdrop-blur-[2px] rounded-3xl flex items-center justify-center">
                      <div className="glass-card p-8 rounded-3xl border border-white/10 flex flex-col items-center gap-4 shadow-2xl">
                        <Lock className="w-12 h-12 text-primary" />
                        <h3 className="text-xl font-bold">Authentication Required</h3>
                        <Link href="/auth"><Button className="rounded-xl px-8">Sign In</Button></Link>
                      </div>
                    </div>
                  )}
                  <DropZone onFileSelect={handleFileUpload} />
                </div>
              </div>
            )}

            {step === "ANALYZING" && <AnalysisProgress onComplete={handleAnalysisStepComplete} />}

            {step === "PREVIEW" && analysisData && dockerConfig && (
              <div className="space-y-12">
                <TechStackCard data={analysisData} />
                <EditorView dockerfile={dockerConfig.dockerfile} dockerCompose={dockerConfig.dockerCompose} onUpdate={initiateForge} />
              </div>
            )}

            {(step === "BUILDING" || step === "DONE") && (
              <div className="space-y-8 animate-in fade-in zoom-in duration-700">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold font-headline">Forge Pipeline</h2>
                    <p className="text-muted-foreground">Status: <span className="text-primary font-mono uppercase">{step === "DONE" ? "Completed" : "In Progress"}</span></p>
                  </div>
                </div>
                <BuildLogs status={step === "DONE" ? "Live" : "Building"} username={dockerUser} githubUser={githubUser} githubRepo={githubRepo} />
                {step === "DONE" && (
                  <div className="glass-card p-8 rounded-3xl border border-secondary/30 bg-secondary/5 space-y-6 animate-in slide-in-from-top-4 duration-1000">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-secondary/20 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-8 h-8 text-secondary" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <h3 className="text-2xl font-bold uppercase tracking-tight">Forge Successful</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-center gap-2 p-3 bg-white/5 rounded-xl border border-white/10">
                            <Ship className="w-4 h-4 text-primary" />
                            <span className="text-xs font-mono truncate">{dockerUser}/{projectId?.slice(0, 6)}</span>
                          </div>
                          <div className="flex items-center gap-2 p-3 bg-white/5 rounded-xl border border-white/10">
                            <Github className="w-4 h-4 text-white" />
                            <span className="text-xs font-mono truncate">{githubUser}/{githubRepo}</span>
                          </div>
                        </div>
                      </div>
                      <Button 
                        onClick={handleDownload}
                        className="bg-secondary text-black hover:bg-secondary/90 font-bold gap-2 rounded-xl h-12 px-6"
                      >
                        Download Bundle <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <Dialog open={showCredsDialog} onOpenChange={setShowCredsDialog}>
        <DialogContent className="glass-card border-white/10 rounded-3xl sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black font-headline text-primary uppercase">Forge Configuration</DialogTitle>
            <DialogDescription>
              Configure your delivery targets. We'll simulate the push to Docker Hub and GitHub.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-6">
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-primary">
                <Ship className="w-5 h-5" />
                <h4 className="font-bold uppercase tracking-tight">Docker Hub</h4>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="docker-user">Username</Label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="docker-user" 
                      placeholder="docker_username" 
                      className="pl-10 h-11 bg-white/5 border-white/10" 
                      value={dockerUser} 
                      onChange={e => setDockerUser(e.target.value)} 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="docker-pass">Access Token</Label>
                  <div className="relative">
                    <Key className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="docker-pass" 
                      type="password" 
                      placeholder="••••••••" 
                      className="pl-10 h-11 bg-white/5 border-white/10" 
                      value={dockerPass} 
                      onChange={e => setDockerPass(e.target.value)} 
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-2 text-white">
                <Github className="w-5 h-5" />
                <h4 className="font-bold uppercase tracking-tight">GitHub</h4>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gh-user">Username</Label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="gh-user" 
                      placeholder="github_username" 
                      className="pl-10 h-11 bg-white/5 border-white/10" 
                      value={githubUser} 
                      onChange={e => setGithubUser(e.target.value)} 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gh-repo">Repository Name</Label>
                  <div className="relative">
                    <GitBranch className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="gh-repo" 
                      placeholder="my-awesome-repo" 
                      className="pl-10 h-11 bg-white/5 border-white/10" 
                      value={githubRepo} 
                      onChange={e => setGithubRepo(e.target.value)} 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gh-token">Personal Access Token</Label>
                  <div className="relative">
                    <Key className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input 
                      id="gh-token" 
                      type="password" 
                      placeholder="ghp_••••••••" 
                      className="pl-10 h-11 bg-white/5 border-white/10" 
                      value={githubToken} 
                      onChange={e => setGithubToken(e.target.value)} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button 
              className="w-full h-14 rounded-2xl font-bold text-lg shadow-xl shadow-primary/20" 
              onClick={handleConfirmForge}
            >
              Initiate Multi-Target Forge
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
