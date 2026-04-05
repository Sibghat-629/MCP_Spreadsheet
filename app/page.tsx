"use client";

import { CopilotChat } from "@copilotkit/react-ui";
import { CopilotActionHandler } from "./components/CopilotActionHandler";
import { CopilotKitCSSProperties } from "@copilotkit/react-ui";
import { MCPConfigForm } from "./components/MCPConfigForm";
import { useState } from "react";
import SpreadsheetRenderer from "./components/SpreadsheetRenderer";
import { INSTRUCTIONS } from "./instructions";
import { Navbar } from "./components/Navbar";
import { MessageSquare, X, Sparkles } from "lucide-react";

export default function Home() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showSpreadsheet, setShowSpreadsheet] = useState(false);

  return (
    <div className="min-h-screen flex flex-col relative">
      <Navbar />
      <CopilotActionHandler />

      {/* Main content area */}
      <div className="flex-1 p-4 md:p-6 lg:p-8 lg:mr-[32vw] overflow-y-auto">
        <MCPConfigForm
          showSpreadsheet={showSpreadsheet}
          setShowSpreadsheet={setShowSpreadsheet}
        />
        {showSpreadsheet && (
          <div className="animate-fade-in-up mt-6">
            <SpreadsheetRenderer />
          </div>
        )}
      </div>

      {/* Mobile chat FAB */}
      <button
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-2xl lg:hidden 
                   bg-gradient-to-br from-primary to-purple-500 text-white
                   hover:shadow-primary/25 hover:scale-105 
                   transition-all duration-300 group"
        aria-label="Toggle chat"
      >
        <div className="relative">
          {isChatOpen ? (
            <X className="h-6 w-6 transition-transform duration-300 group-hover:rotate-90" />
          ) : (
            <>
              <MessageSquare className="h-6 w-6" />
              <Sparkles className="absolute -top-1 -right-1 w-3 h-3 text-amber-300 animate-float" />
            </>
          )}
        </div>
      </button>

      {/* Chat Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-full md:w-[80vw] lg:w-[32vw] 
                    border-l border-border/50 shadow-2xl
                    transition-transform duration-500 ease-out z-40
                    ${isChatOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}`}
        style={
          {
            "--copilot-kit-primary-color": "var(--primary)",
            background: "var(--card)",
          } as CopilotKitCSSProperties
        }
      >
        {/* Chat header gradient bar */}
        <div className="h-1 w-full bg-gradient-to-r from-primary via-purple-500 to-pink-500" />
        
        <CopilotChat
          className="h-[calc(100%-4px)] flex flex-col"
          instructions={INSTRUCTIONS}
          labels={{
            title: "MCP Assistant",
            initial: "Hi! I'm connected to your MCP servers. Ask me anything or use tools from your configured servers.",
          }}
        />
      </div>
    </div>
  );
}
