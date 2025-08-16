import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface PromptInputProps {
  customPrompt: string;
  onPromptChange: (prompt: string) => void;
}

const promptTemplates = {
  'action-items': 'Create a summary focusing on action items, decisions made, and next steps. Include assigned responsibilities and deadlines. Format as bullet points with clear ownership and due dates.',
  'executive': 'Provide a high-level executive summary highlighting key decisions, strategic outcomes, and business impact. Keep it concise and focus on outcomes that matter to leadership.',
  'detailed': 'Generate a comprehensive summary covering all discussion points, participant contributions, and detailed context. Include background information and reasoning behind decisions.'
};

export function PromptInput({ customPrompt, onPromptChange }: PromptInputProps) {
  const handleTemplateUse = (template: keyof typeof promptTemplates) => {
    onPromptChange(promptTemplates[template]);
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 sm:p-8">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">
          2
        </div>
        <h3 className="text-xl font-semibold">Customize Summary Instructions</h3>
      </div>

      <div className="space-y-4">
        {/* Prompt Templates */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <Button
            variant="outline"
            className="p-3 h-auto text-left justify-start border border-gray-200 dark:border-slate-600 hover:border-primary dark:hover:border-primary hover:bg-gray-50 dark:hover:bg-slate-700"
            onClick={() => handleTemplateUse('action-items')}
          >
            <div>
              <div className="font-medium text-sm mb-1">Action Items</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Focus on tasks and responsibilities</div>
            </div>
          </Button>
          
          <Button
            variant="outline"
            className="p-3 h-auto text-left justify-start border border-gray-200 dark:border-slate-600 hover:border-primary dark:hover:border-primary hover:bg-gray-50 dark:hover:bg-slate-700"
            onClick={() => handleTemplateUse('executive')}
          >
            <div>
              <div className="font-medium text-sm mb-1">Executive Summary</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">High-level overview and decisions</div>
            </div>
          </Button>
          
          <Button
            variant="outline"
            className="p-3 h-auto text-left justify-start border border-gray-200 dark:border-slate-600 hover:border-primary dark:hover:border-primary hover:bg-gray-50 dark:hover:bg-slate-700"
            onClick={() => handleTemplateUse('detailed')}
          >
            <div>
              <div className="font-medium text-sm mb-1">Detailed Notes</div>
              <div className="text-xs text-gray-600 dark:text-gray-400">Comprehensive meeting breakdown</div>
            </div>
          </Button>
        </div>

        <Textarea
          placeholder="Describe how you want the meeting summarized. For example: 'Create a summary focusing on action items, decisions made, and next steps. Include assigned responsibilities and deadlines.'"
          value={customPrompt}
          onChange={(e) => onPromptChange(e.target.value)}
          className="w-full h-32 resize-none"
        />
      </div>
    </div>
  );
}
