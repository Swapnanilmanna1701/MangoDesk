import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { History, ChevronRight } from "lucide-react";
import type { Summary } from "@shared/schema";

interface RecentSummariesProps {
  onLoadSummary: (summary: Summary) => void;
}

export function RecentSummaries({ onLoadSummary }: RecentSummariesProps) {
  const { data: summaries, isLoading } = useQuery<Summary[]>({
    queryKey: ["/api/summaries"],
  });

  if (isLoading) {
    return (
      <div className="mt-12 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 sm:p-8">
        <h3 className="text-xl font-semibold mb-6 flex items-center">
          <History className="mr-3 text-gray-500" size={20} />
          Recent Summaries
        </h3>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-16 bg-gray-200 dark:bg-slate-600 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!summaries || summaries.length === 0) {
    return (
      <div className="mt-12 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 sm:p-8">
        <h3 className="text-xl font-semibold mb-6 flex items-center">
          <History className="mr-3 text-gray-500" size={20} />
          Recent Summaries
        </h3>
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">No summaries created yet.</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Your generated summaries will appear here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-12 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6 sm:p-8">
      <h3 className="text-xl font-semibold mb-6 flex items-center">
        <History className="mr-3 text-gray-500" size={20} />
        Recent Summaries
      </h3>
      
      <div className="space-y-3">
        {summaries.map((summary) => (
          <Button
            key={summary.id}
            variant="ghost"
            className="w-full flex items-center justify-between p-4 h-auto border border-gray-200 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 hover:border-primary dark:hover:border-primary"
            onClick={() => onLoadSummary(summary)}
          >
            <div className="flex-1 text-left">
              <h4 className="font-medium">{summary.title}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {summary.createdAt ? new Date(summary.createdAt).toLocaleString() : "Unknown date"}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span
                className={`text-xs px-2 py-1 rounded-full ${
                  summary.status === "sent"
                    ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                    : "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                }`}
              >
                {summary.status === "sent" ? "Sent" : "Draft"}
              </span>
              <ChevronRight className="text-gray-400" size={16} />
            </div>
          </Button>
        ))}
      </div>
    </div>
  );
}
