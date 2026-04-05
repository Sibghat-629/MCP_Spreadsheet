"use client";

import {
  Calculator,
  Search,
  Database,
  ArrowRight,
  FolderOpen,
  Globe,
  FileCode,
} from "lucide-react";
import { JSX } from "react";

type ExampleConfig = {
  name: string;
  description: string;
  config: Record<string, any>;
  icon: JSX.Element;
  gradient: string;
};

const EXAMPLE_CONFIGS: ExampleConfig[] = [
  {
    name: "Math Service",
    description: "Expanded math operations (+, -, *, /, %, power, log, stats, trigonometry)",
    icon: <Calculator className="h-4 w-4" />,
    gradient: "from-emerald-500 to-teal-400",
    config: {
      math: {
        command: "python",
        args: ["agent/math_server.py"],
        transport: "stdio",
      },
    },
  },
  {
    name: "Files management",
    description: "Safe file operations: read, write, list files and directories.",
    icon: <FolderOpen className="h-4 w-4" />,
    gradient: "from-orange-500 to-amber-400",
    config: {
      files: {
        command: "python",
        args: ["agent/files_server.py"],
        transport: "stdio",
      },
    },
  },
  {
    name: "Web Search (SSE)",
    description: "Connect to a hypothetical search service via SSE.",
    icon: <Search className="h-4 w-4" />,
    gradient: "from-blue-500 to-cyan-400",
    config: {
      search: {
        url: "http://localhost:8000/search/events",
        transport: "sse",
      },
    },
  },
  {
    name: "Full Tool Stack",
    description: "Connects everything: Math, Files, and hypothetical search.",
    icon: <Database className="h-4 w-4" />,
    gradient: "from-indigo-500 to-violet-400",
    config: {
      math: {
        command: "python",
        args: ["agent/math_server.py"],
        transport: "stdio",
      },
      files: {
        command: "python",
        args: ["agent/files_server.py"],
        transport: "stdio",
      },
      search: {
        url: "http://localhost:8000/search/events",
        transport: "sse",
      },
    },
  },
];

interface ExampleConfigsProps {
  onSelectConfig: (config: Record<string, any>) => void;
}

export function ExampleConfigs({ onSelectConfig }: ExampleConfigsProps) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {EXAMPLE_CONFIGS.map((example, index) => (
          <div
            key={example.name}
            className="group relative rounded-xl border border-border/50 bg-card/40 overflow-hidden
                       card-hover animate-fade-in-up hover:shadow-xl hover:shadow-primary/10"
            style={{ animationDelay: `${index * 80}ms` }}
          >
            <div className={`h-0.5 w-full bg-gradient-to-r ${example.gradient}`} />
            <div className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg bg-gradient-to-br ${example.gradient} text-white shrink-0 shadow-md`}>
                    {example.icon}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm group-hover:gradient-text">{example.name}</h4>
                    <p className="text-[11px] leading-relaxed text-muted-foreground mt-1 line-clamp-2">
                      {example.description}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onSelectConfig(example.config)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium
                             bg-primary/10 text-primary border border-primary/20 
                             hover:bg-primary hover:text-white
                             transition-all duration-300 transform group-hover:scale-105"
                >
                  Apply
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
              <div className="mt-4">
                <div className="flex items-center gap-1.5 mb-1.5 px-1">
                   <FileCode className="w-3 h-3 text-muted-foreground" />
                   <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest">Configuration</span>
                </div>
                <pre className="text-[10px] p-2.5 rounded-lg bg-black/20 overflow-auto max-h-24 font-mono text-muted-foreground/90 border border-white/5">
                  {JSON.stringify(example.config, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
