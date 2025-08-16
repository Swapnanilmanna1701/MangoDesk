import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Upload, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TranscriptInputProps {
  onTranscriptChange: (transcript: string) => void;
  transcript: string;
}

export function TranscriptInput({ onTranscriptChange, transcript }: TranscriptInputProps) {
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload files smaller than 10MB",
        variant: "destructive",
      });
      return;
    }

    // Validate file type
    const allowedTypes = ['.txt', '.pdf', '.docx'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!allowedTypes.includes(fileExtension)) {
      toast({
        title: "Unsupported file type",
        description: "Please upload .txt, .pdf, or .docx files",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      const result = await response.json();
      onTranscriptChange(result.text);
      
      toast({
        title: "File uploaded successfully",
        description: `Extracted text from ${result.filename}`,
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 sm:p-8">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">
          1
        </div>
        <h3 className="text-xl font-semibold">Upload or Paste Transcript</h3>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 dark:bg-slate-700 rounded-lg p-1">
        <Button
          variant="ghost"
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
            activeTab === "upload"
              ? "bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          }`}
          onClick={() => setActiveTab("upload")}
        >
          <Upload className="mr-2" size={16} />
          Upload File
        </Button>
        <Button
          variant="ghost"
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
            activeTab === "paste"
              ? "bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm"
              : "text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
          }`}
          onClick={() => setActiveTab("paste")}
        >
          <FileText className="mr-2" size={16} />
          Paste Text
        </Button>
      </div>

      {/* Upload Tab Content */}
      {activeTab === "upload" && (
        <div
          className="border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-8 text-center hover:border-primary dark:hover:border-primary transition-colors duration-200 cursor-pointer"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            accept=".txt,.pdf,.docx"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
          <div className="mb-4">
            <Upload className="text-4xl text-gray-400 dark:text-slate-500 mb-4 mx-auto" size={48} />
          </div>
          <h4 className="text-lg font-medium mb-2">
            {isUploading ? "Processing file..." : "Drop your transcript file here"}
          </h4>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {isUploading ? "Please wait..." : "or click to browse"}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mb-4">
            Supports .txt, .pdf, .docx files up to 10MB
          </p>
          <Button disabled={isUploading} className="bg-primary hover:bg-primary/90">
            {isUploading ? "Processing..." : "Select File"}
          </Button>
        </div>
      )}

      {/* Paste Tab Content */}
      {activeTab === "paste" && (
        <div>
          <Textarea
            placeholder="Paste your meeting transcript here..."
            value={transcript}
            onChange={(e) => onTranscriptChange(e.target.value)}
            className="w-full h-48 resize-none"
          />
          <div className="mt-2 text-right text-sm text-gray-500 dark:text-gray-400">
            <span>{transcript.length}</span> / 50,000 characters
          </div>
        </div>
      )}
    </div>
  );
}
