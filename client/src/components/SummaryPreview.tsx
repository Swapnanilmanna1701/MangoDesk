import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Eye, Download, FileText, Clock, Minimize, Calendar } from "lucide-react";
import { Summary } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface SummaryPreviewProps {
  summary: Summary & { compressionRatio: number };
}

export function SummaryPreview({ summary }: SummaryPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleDownload = async (format: 'pdf' | 'docx') => {
    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`/api/summaries/${summary.id}/download/${format}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to download ${format.toUpperCase()}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      
      const filename = `${summary.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_summary.${format}`;
      a.download = filename;
      
      document.body.appendChild(a);
      a.click();
      
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Download started",
        description: `Your ${format.toUpperCase()} file is downloading`,
      });
    } catch (error: any) {
      toast({
        title: "Download failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2"
        >
          <Eye size={16} />
          Preview
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-xl font-bold text-left">
            {summary.title}
          </DialogTitle>
          <DialogDescription className="text-left space-y-3">
            <div className="flex flex-wrap gap-3 text-sm">
              <div className="flex items-center gap-1">
                <Calendar size={14} />
                <span>{new Date(summary.createdAt).toLocaleDateString()} {new Date(summary.createdAt).toLocaleTimeString()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock size={14} />
                <span>{(summary.generationTime / 1000).toFixed(1)}s</span>
              </div>
              <div className="flex items-center gap-1">
                <FileText size={14} />
                <span>{summary.wordCount} words</span>
              </div>
              <div className="flex items-center gap-1">
                <Minimize size={14} />
                <span>{summary.compressionRatio}% compression</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Badge variant={summary.status === 'sent' ? 'default' : 'secondary'}>
                {summary.status}
              </Badge>
            </div>
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 min-h-0 space-y-4">
          {/* Custom Instructions Section */}
          <div>
            <h3 className="font-semibold text-sm mb-2 text-muted-foreground">Custom Instructions</h3>
            <div className="bg-muted/50 rounded-lg p-3 text-sm">
              {summary.customPrompt}
            </div>
          </div>
          
          {/* Summary Content */}
          <div className="flex-1">
            <h3 className="font-semibold text-sm mb-2 text-muted-foreground">Generated Summary</h3>
            <ScrollArea className="h-[400px] w-full border rounded-lg">
              <div className="p-4">
                <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                  {summary.generatedSummary}
                </pre>
              </div>
            </ScrollArea>
          </div>
        </div>
        
        {/* Download Actions */}
        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            Download formats available
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleDownload('pdf')}
              className="gap-2"
            >
              <Download size={16} />
              PDF
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleDownload('docx')}
              className="gap-2"
            >
              <Download size={16} />
              DOCX
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}