import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Wand2, Copy, RotateCcw, Clock, FileText, Minimize, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { SummaryPreview } from "@/components/SummaryPreview";
import type { Summary } from "@shared/schema";

interface SummaryGenerationProps {
  transcript: string;
  customPrompt: string;
  onSummaryGenerated: (summary: Summary & { compressionRatio: number }) => void;
  generatedSummary?: Summary & { compressionRatio: number };
}

export function SummaryGeneration({ 
  transcript, 
  customPrompt, 
  onSummaryGenerated,
  generatedSummary 
}: SummaryGenerationProps) {
  const [summary, setSummary] = useState(generatedSummary?.generatedSummary || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/summaries", {
        originalTranscript: transcript,
        customPrompt: customPrompt,
        title: "Meeting Summary - " + new Date().toLocaleDateString(),
      });
      return await response.json();
    },
    onSuccess: (data) => {
      setSummary(data.generatedSummary);
      onSummaryGenerated(data);
      toast({
        title: "Summary generated!",
        description: `Generated in ${(data.generationTime / 1000).toFixed(1)}s`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/summaries"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (updatedSummary: string) => {
      if (!generatedSummary?.id) throw new Error("No summary to update");
      const response = await apiRequest("PATCH", `/api/summaries/${generatedSummary.id}`, {
        generatedSummary: updatedSummary,
      });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Summary updated",
        description: "Your changes have been saved",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/summaries"] });
    },
  });

  const handleGenerate = () => {
    if (!transcript.trim()) {
      toast({
        title: "No transcript provided",
        description: "Please upload a file or paste transcript text first",
        variant: "destructive",
      });
      return;
    }
    
    if (!customPrompt.trim()) {
      toast({
        title: "No prompt provided",
        description: "Please provide summarization instructions",
        variant: "destructive",
      });
      return;
    }

    generateMutation.mutate();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      toast({
        title: "Copied to clipboard",
        description: "Summary has been copied to your clipboard",
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  const handleSummaryChange = (newSummary: string) => {
    setSummary(newSummary);
    if (generatedSummary?.id) {
      updateMutation.mutate(newSummary);
    }
  };

  const canGenerate = transcript.trim() && customPrompt.trim();

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 sm:p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">
            3
          </div>
          <h3 className="text-xl font-semibold">Generate AI Summary</h3>
        </div>
        <Button
          onClick={handleGenerate}
          disabled={!canGenerate || generateMutation.isPending}
          className="bg-primary hover:bg-primary/90"
        >
          <Wand2 className="mr-2" size={16} />
          {generateMutation.isPending ? "Generating..." : "Generate Summary"}
        </Button>
      </div>

      {/* Loading State */}
      {generateMutation.isPending && (
        <div className="text-center py-12">
          <div className="inline-flex items-center space-x-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="text-lg">Processing your transcript...</span>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mt-2">This may take up to 10 seconds</p>
        </div>
      )}

      {/* Summary Output */}
      {(summary || generatedSummary) && !generateMutation.isPending && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium mb-2">Generated Summary</label>
            <div className="flex space-x-2">
              {generatedSummary && (
                <SummaryPreview summary={generatedSummary} />
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <Copy size={16} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleGenerate}
                disabled={!canGenerate || generateMutation.isPending}
                className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <RotateCcw size={16} />
              </Button>
            </div>
          </div>
          
          <Textarea
            value={summary}
            onChange={(e) => handleSummaryChange(e.target.value)}
            className="w-full h-64 resize-none font-mono text-sm"
            placeholder="Your generated summary will appear here..."
          />
          
          {/* Summary Stats */}
          {generatedSummary && (
            <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center space-x-1">
                <Clock size={14} />
                <span>Generated in {(generatedSummary.generationTime / 1000).toFixed(1)}s</span>
              </div>
              <div className="flex items-center space-x-1">
                <FileText size={14} />
                <span>{generatedSummary.wordCount} words</span>
              </div>
              <div className="flex items-center space-x-1">
                <Minimize size={14} />
                <span>{generatedSummary.compressionRatio}% compression</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
