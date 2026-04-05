"use client";

import { ThemeToggle } from "./ThemeToggle";
import { Cpu, Github, BookOpen, Zap } from "lucide-react";

export function Navbar() {
  return (
    <nav className="sticky top-0 z-40 w-full glass border-b border-border/50">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-xl blur-lg" />
              <div className="relative p-2 rounded-xl bg-gradient-to-br from-primary to-purple-500">
                <Cpu className="w-5 h-5 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                <span className="gradient-text">Open MCP</span>
              </h1>
              <p className="text-[10px] text-muted-foreground -mt-0.5 tracking-widest uppercase">
                Client
              </p>
            </div>
          </div>

          {/* Center Links */}
          <div className="hidden md:flex items-center gap-1">
            <a
              href="https://github.com/CopilotKit/mcp-client-langgraph"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all duration-200"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
            <a
              href="https://docs.copilotkit.ai/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all duration-200"
            >
              <BookOpen className="w-4 h-4" />
              Docs
            </a>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
              <Zap className="w-3 h-3" />
              v2.0
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  );
}
