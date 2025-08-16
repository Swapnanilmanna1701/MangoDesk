import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Summary } from "@shared/schema";

interface EmailSharingProps {
  summary?: Summary & { compressionRatio: number };
}

export function EmailSharing({ summary }: EmailSharingProps) {
  const [recipients, setRecipients] = useState("");
  const [subject, setSubject] = useState(summary?.title || "Meeting Summary");
  const [message, setMessage] = useState("");
  const [includePdf, setIncludePdf] = useState(true);
  const [includeDocx, setIncludeDocx] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendEmailMutation = useMutation({
    mutationFn: async () => {
      if (!summary?.id) throw new Error("No summary to send");
      
      const response = await apiRequest("POST", `/api/summaries/${summary.id}/email`, {
        recipients,
        subject,
        message,
        includePdf,
        includeDocx,
      });
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Email sent successfully!",
        description: "Your summary has been shared with the recipients",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/summaries"] });
      // Reset form
      setRecipients("");
      setMessage("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send email",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSendEmail = () => {
    if (!summary) {
      toast({
        title: "No summary to send",
        description: "Please generate a summary first",
        variant: "destructive",
      });
      return;
    }

    if (!recipients.trim()) {
      toast({
        title: "No recipients",
        description: "Please enter at least one email address",
        variant: "destructive",
      });
      return;
    }

    if (!subject.trim()) {
      toast({
        title: "No subject",
        description: "Please enter an email subject",
        variant: "destructive",
      });
      return;
    }

    sendEmailMutation.mutate();
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 sm:p-8">
      <div className="flex items-center mb-6">
        <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">
          4
        </div>
        <h3 className="text-xl font-semibold">Share Summary via Email</h3>
      </div>

      <div className="space-y-6">
        {/* Email Recipients */}
        <div>
          <label className="block text-sm font-medium mb-2">Email Recipients</label>
          <div className="space-y-2">
            <Input
              type="email"
              placeholder="Enter email addresses separated by commas"
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
            />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Separate multiple email addresses with commas
            </p>
          </div>
        </div>

        {/* Email Subject */}
        <div>
          <label className="block text-sm font-medium mb-2">Subject Line</label>
          <Input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Meeting Summary"
          />
        </div>

        {/* Email Message */}
        <div>
          <label className="block text-sm font-medium mb-2">Additional Message (Optional)</label>
          <Textarea
            placeholder="Add a personal message to include with the summary..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full h-24 resize-none"
          />
        </div>

        {/* Send Options */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center space-x-3">
              <Checkbox
                id="includePdf"
                checked={includePdf}
                onCheckedChange={(checked) => setIncludePdf(checked as boolean)}
              />
              <label htmlFor="includePdf" className="text-sm">
                Include PDF attachment
              </label>
            </div>
            <div className="flex items-center space-x-3">
              <Checkbox
                id="includeDocx"
                checked={includeDocx}
                onCheckedChange={(checked) => setIncludeDocx(checked as boolean)}
              />
              <label htmlFor="includeDocx" className="text-sm">
                Include DOCX attachment
              </label>
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              onClick={handleSendEmail}
              disabled={sendEmailMutation.isPending || !summary}
              className="bg-green-500 hover:bg-green-600"
            >
              <Send className="mr-2" size={16} />
              {sendEmailMutation.isPending ? "Sending..." : "Send Email"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
