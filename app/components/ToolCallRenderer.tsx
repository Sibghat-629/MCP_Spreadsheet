"use client";

import { useState } from "react";
import { ChevronDown, Loader2, CheckCircle2, AlertCircle, Clock, Wrench } from "lucide-react";

type ToolCallRendererProps = {
  name: string;
  args: any;
  status: string;
  result: any;
};

export const ToolCallRenderer: React.FC<ToolCallRendererProps> = ({
  name,
  args,
  status,
  result,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatJSON = (obj: any) => {
    try {
      return JSON.stringify(obj, null, 2);
    } catch {
      return String(obj);
    }
  };

  const statusConfig: Record<string, { icon: React.ReactNode; bg: string; text: string; dot: string }> = {
    running: {
      icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
      bg: "bg-amber-500/10",
      text: "text-amber-500",
      dot: "status-dot-connecting",
    },
    executing: {
      icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
      bg: "bg-amber-500/10",
      text: "text-amber-500",
      dot: "status-dot-connecting",
    },
    complete: {
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      bg: "bg-emerald-500/10",
      text: "text-emerald-500",
      dot: "status-dot-connected",
    },
    inProgress: {
      icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
      bg: "bg-blue-500/10",
      text: "text-blue-500",
      dot: "status-dot-connecting",
    },
    error: {
      icon: <AlertCircle className="w-3.5 h-3.5" />,
      bg: "bg-red-500/10",
      text: "text-red-500",
      dot: "status-dot-disconnected",
    },
    pending: {
      icon: <Clock className="w-3.5 h-3.5" />,
      bg: "bg-blue-500/10",
      text: "text-blue-500",
      dot: "status-dot-connecting",
    },
  };

  const currentStatus = statusConfig[status.toLowerCase()] || {
    icon: <Wrench className="w-3.5 h-3.5" />,
    bg: "bg-muted",
    text: "text-muted-foreground",
    dot: "",
  };

  return (
    <div className="my-2 rounded-xl border border-border/50 overflow-hidden bg-card/50 shadow-sm">
      {/* Header */}
      <div
        className="flex items-center justify-between p-3 cursor-pointer hover:bg-secondary/40 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Wrench className="w-3.5 h-3.5 text-primary" />
          </div>
          <span className="font-medium text-sm">{name}</span>
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${currentStatus.bg} ${currentStatus.text}`}>
            {currentStatus.icon}
            {status}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </div>

      {/* Details */}
      {isExpanded && (
        <div className="px-3 pb-3 border-t border-border/50 animate-fade-in-up">
          <div className="mt-3 space-y-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">Arguments</p>
              <pre className="text-xs p-3 rounded-lg bg-secondary/50 overflow-auto max-h-40 font-mono">
                {formatJSON(args)}
              </pre>
            </div>
            {result && (
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1.5">Result</p>
                <pre className="text-xs p-3 rounded-lg bg-secondary/50 overflow-auto max-h-40 font-mono">
                  {formatJSON(result)}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};