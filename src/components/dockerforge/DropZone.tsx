
"use client";

import React, { useCallback, useState } from "react";
import { Upload, FileArchive, X, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropZoneProps {
  onFileSelect: (file: File) => void;
}

export function DropZone({ onFileSelect }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].name.endsWith(".zip")) {
      setSelectedFile(files[0]);
      onFileSelect(files[0]);
    }
  }, [onFileSelect]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
      onFileSelect(files[0]);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto group">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed rounded-3xl p-12 transition-all duration-300 glass-card flex flex-col items-center justify-center cursor-pointer",
          isDragging ? "border-primary bg-primary/10 scale-[1.02]" : "border-white/10 hover:border-primary/40",
          selectedFile ? "border-secondary/50" : ""
        )}
        onClick={() => !selectedFile && document.getElementById("file-upload")?.click()}
      >
        <input
          id="file-upload"
          type="file"
          accept=".zip"
          className="hidden"
          onChange={handleFileInput}
        />

        {selectedFile ? (
          <div className="flex flex-col items-center animate-in zoom-in duration-300">
            <div className="w-20 h-20 rounded-2xl bg-secondary/20 flex items-center justify-center mb-4 border border-secondary/30 relative">
              <FileArchive className="w-10 h-10 text-secondary" />
              <button 
                onClick={clearFile}
                className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 hover:scale-110 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h3 className="text-xl font-semibold mb-1">{selectedFile.name}</h3>
            <p className="text-muted-foreground text-sm">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to Forge</p>
            <div className="mt-6 flex items-center gap-2 text-secondary animate-pulse-subtle">
              <CheckCircle2 className="w-5 h-5" />
              <span className="font-medium">File Uploaded Successfully</span>
            </div>
          </div>
        ) : (
          <>
            <div className={cn(
              "w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center mb-6 border border-white/10 group-hover:bg-primary/10 group-hover:border-primary/30 transition-all",
              isDragging && "bg-primary/20 border-primary animate-bounce"
            )}>
              <Upload className={cn("w-10 h-10 text-muted-foreground group-hover:text-primary transition-colors", isDragging && "text-primary")} />
            </div>
            <h2 className="text-2xl font-headline font-bold mb-2 text-center">Drop your project here</h2>
            <p className="text-muted-foreground text-center max-w-sm">
              Upload your project as a <span className="text-primary font-mono">.zip</span> archive. 
              We'll auto-detect your stack and build your Docker environment.
            </p>
            <div className="mt-8 px-6 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 transition-colors">
              Browse Files
            </div>
          </>
        )}
      </div>
    </div>
  );
}
