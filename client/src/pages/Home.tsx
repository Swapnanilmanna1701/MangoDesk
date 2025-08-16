import { useState } from "react";
import { Header } from "@/components/Header";
import { TranscriptInput } from "@/components/TranscriptInput";
import { PromptInput } from "@/components/PromptInput";
import { SummaryGeneration } from "@/components/SummaryGeneration";
import { EmailSharing } from "@/components/EmailSharing";
import { RecentSummaries } from "@/components/RecentSummaries";
import type { Summary } from "@shared/schema";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [customPrompt, setCustomPrompt] = useState(
    "Create a summary focusing on action items, decisions made, and next steps. Include assigned responsibilities and deadlines."
  );
  const [generatedSummary, setGeneratedSummary] = useState<
    (Summary & { compressionRatio: number }) | undefined
  >();

  const handleLoadSummary = (summary: Summary) => {
    setTranscript(summary.originalTranscript);
    setCustomPrompt(summary.customPrompt);
    setGeneratedSummary({
      ...summary,
      compressionRatio: 0, // We don't store this, so calculate it if needed
    });
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-gray-900 dark:text-white transition-colors duration-300">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            Transform Meeting Transcripts into Actionable Summaries
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Upload your meeting transcripts or paste text directly. Get AI-powered summaries tailored to your specific needs, then share them instantly via email.
          </p>
        </div>

        {/* Processing Workflow */}
        <div className="space-y-8">
          <TranscriptInput
            onTranscriptChange={setTranscript}
            transcript={transcript}
          />

          <PromptInput
            customPrompt={customPrompt}
            onPromptChange={setCustomPrompt}
          />

          <SummaryGeneration
            transcript={transcript}
            customPrompt={customPrompt}
            onSummaryGenerated={setGeneratedSummary}
            generatedSummary={generatedSummary}
          />

          <EmailSharing summary={generatedSummary} />
        </div>

        <RecentSummaries onLoadSummary={handleLoadSummary} />
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 dark:border-slate-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600 dark:text-gray-400">
            <p className="text-sm">© 2024 MeetingSummary AI. Powered by artificial intelligence.</p>
            <p className="text-xs mt-2">Secure • Private • Efficient</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
