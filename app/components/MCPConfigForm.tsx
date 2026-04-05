"use client";

import { useState, useEffect } from "react";
import { useCoAgent } from "@copilotkit/react-core";
import { ExampleConfigs } from "./ExampleConfigs";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Terminal,
  Globe,
  Server,
  Download,
  Upload,
  X,
  Table2,
  ChevronRight,
  WifiOff,
  Activity,
  Layers,
  ExternalLink,
} from "lucide-react";

type ConnectionType = "stdio" | "sse";

interface StdioConfig {
  command: string;
  args: string[];
  transport: "stdio";
}

interface SSEConfig {
  url: string;
  transport: "sse";
}

type ServerConfig = StdioConfig | SSEConfig;

interface AgentState {
  mcp_config: Record<string, ServerConfig>;
}

const STORAGE_KEY = "mcp-agent-state";

export function MCPConfigForm({
  showSpreadsheet,
  setShowSpreadsheet,
}: {
  showSpreadsheet: boolean;
  setShowSpreadsheet: (value: boolean) => void;
}) {
  const [savedConfigs, setSavedConfigs] = useLocalStorage<
    Record<string, ServerConfig>
  >(STORAGE_KEY, {});

  const { state: agentState, setState: setAgentState } = useCoAgent<AgentState>(
    {
      name: "sample_agent",
      initialState: {
        mcp_config: savedConfigs,
      },
    }
  );

  const configs = agentState?.mcp_config || {};

  const setConfigs = (newConfigs: Record<string, ServerConfig>) => {
    setAgentState({ ...agentState, mcp_config: newConfigs });
    setSavedConfigs(newConfigs);
  };

  const [serverName, setServerName] = useState("");
  const [connectionType, setConnectionType] = useState<ConnectionType>("stdio");
  const [command, setCommand] = useState("");
  const [args, setArgs] = useState("");
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showAddServerForm, setShowAddServerForm] = useState(false);
  const [showExampleConfigs, setShowExampleConfigs] = useState(false);

  const totalServers = Object.keys(configs).length;
  const stdioServers = Object.values(configs).filter(
    (c) => c.transport === "stdio"
  ).length;
  const sseServers = Object.values(configs).filter(
    (c) => c.transport === "sse"
  ).length;

  useEffect(() => {
    if (agentState) setIsLoading(false);
  }, [agentState]);

  const handleExampleConfig = (exampleConfig: Record<string, ServerConfig>) => {
    if (Object.keys(configs).length > 0) {
      const shouldReplace = window.confirm(
        "Replace current config? OK = Replace, Cancel = Merge"
      );
      setConfigs(shouldReplace ? exampleConfig : { ...configs, ...exampleConfig });
    } else {
      setConfigs(exampleConfig);
    }
    setShowExampleConfigs(false);
    toast.success("Configuration loaded successfully");
  };

  const addConfig = () => {
    if (!serverName) {
      toast.error("Please enter a server name");
      return;
    }

    const newConfig =
      connectionType === "stdio"
        ? { command, args: args.split(" ").filter((a) => a.trim() !== ""), transport: "stdio" as const }
        : { url, transport: "sse" as const };

    setConfigs({ ...configs, [serverName]: newConfig });
    setServerName("");
    setCommand("");
    setArgs("");
    setUrl("");
    setShowAddServerForm(false);
    toast.success(`Server "${serverName}" added`);
  };

  const removeConfig = (name: string) => {
    const newConfigs = { ...configs };
    delete newConfigs[name];
    setConfigs(newConfigs);
    toast.info(`Server "${name}" removed`);
  };

  const exportConfigs = () => {
    const blob = new Blob([JSON.stringify(configs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mcp-config.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Configuration exported");
  };

  const importConfigs = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target?.result as string);
          setConfigs({ ...configs, ...imported });
          toast.success("Configuration imported");
        } catch {
          toast.error("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-secondary rounded-lg w-64" />
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-secondary rounded-xl" />
            ))}
          </div>
          <div className="h-48 bg-secondary rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
      {/* ─── Header Section ─── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              <span className="gradient-text">MCP Servers</span>
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Manage and configure your Model Context Protocol servers
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowSpreadsheet(!showSpreadsheet)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                         bg-secondary/80 hover:bg-secondary text-foreground
                         transition-all duration-200 hover:shadow-md"
            >
              <Table2 className="w-4 h-4" />
              {showSpreadsheet ? "Hide" : "Show"} Spreadsheet
            </button>
            <button
              onClick={exportConfigs}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium
                         bg-secondary/80 hover:bg-secondary text-foreground
                         transition-all duration-200 hover:shadow-md"
              title="Export config"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={importConfigs}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium
                         bg-secondary/80 hover:bg-secondary text-foreground
                         transition-all duration-200 hover:shadow-md"
              title="Import config"
            >
              <Upload className="w-4 h-4" />
            </button>
            <button
              onClick={() => setShowAddServerForm(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                         bg-gradient-to-r from-primary to-purple-500 text-white
                         hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.02]
                         transition-all duration-300"
            >
              <Plus className="w-4 h-4" />
              Add Server
            </button>
          </div>
        </div>
      </div>

      {/* ─── Stats Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Servers", value: totalServers, icon: Layers, color: "from-indigo-500 to-blue-500" },
          { label: "Stdio Servers", value: stdioServers, icon: Terminal, color: "from-emerald-500 to-teal-500" },
          { label: "SSE Servers", value: sseServers, icon: Globe, color: "from-violet-500 to-purple-500" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass rounded-2xl p-5 card-hover group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {label}
                </p>
                <p className="text-3xl font-bold mt-1">{value}</p>
              </div>
              <div className={`p-3 rounded-xl bg-gradient-to-br ${color} opacity-80 group-hover:opacity-100 transition-opacity`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ─── Example Configs ─── */}
      <div>
        <button
          onClick={() => setShowExampleConfigs(!showExampleConfigs)}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronRight
            className={`w-4 h-4 transition-transform duration-200 ${
              showExampleConfigs ? "rotate-90" : ""
            }`}
          />
          Example Configurations
        </button>
        {showExampleConfigs && (
          <div className="mt-3 animate-fade-in-up">
            <ExampleConfigs onSelectConfig={handleExampleConfig} />
          </div>
        )}
      </div>

      {/* ─── Server List ─── */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Server className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-lg font-semibold">Server List</h2>
          </div>
          {totalServers > 0 && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Activity className="w-3.5 h-3.5" />
              {totalServers} configured
            </div>
          )}
        </div>

        {totalServers === 0 ? (
          <div className="text-center py-16 space-y-4">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-secondary/80 flex items-center justify-center">
              <WifiOff className="w-7 h-7 text-muted-foreground" />
            </div>
            <div>
              <p className="text-muted-foreground font-medium">No servers configured</p>
              <p className="text-sm text-muted-foreground/70 mt-1">
                Click &quot;Add Server&quot; or load an example to get started
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Object.entries(configs).map(([name, config], index) => (
              <div
                key={name}
                className="relative rounded-xl border border-border/50 bg-card/50 overflow-hidden
                           card-hover group animate-fade-in-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Top gradient line */}
                <div className={`h-0.5 w-full ${
                  config.transport === "stdio"
                    ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                    : "bg-gradient-to-r from-violet-500 to-purple-400"
                }`} />

                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${
                        config.transport === "stdio"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-violet-500/10 text-violet-500"
                      }`}>
                        {config.transport === "stdio" ? (
                          <Terminal className="w-4 h-4" />
                        ) : (
                          <Globe className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{name}</h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="status-dot status-dot-connected" />
                          <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                            {config.transport}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => removeConfig(name)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 
                                 transition-all duration-200 opacity-0 group-hover:opacity-100"
                      title="Remove server"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-1">
                    {config.transport === "stdio" ? (
                      <>
                        <p className="text-xs text-muted-foreground">
                          <span className="text-foreground/70 font-medium">cmd:</span>{" "}
                          <code className="px-1.5 py-0.5 rounded bg-secondary/80 text-xs">{config.command}</code>
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          <span className="text-foreground/70 font-medium">args:</span>{" "}
                          <code className="px-1.5 py-0.5 rounded bg-secondary/80 text-xs">
                            {config.args.join(" ")}
                          </code>
                        </p>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground truncate">
                        <span className="text-foreground/70 font-medium">url:</span>{" "}
                        <code className="px-1.5 py-0.5 rounded bg-secondary/80 text-xs">{config.url}</code>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-border/50 text-center text-xs text-muted-foreground">
          Find more MCP servers at{" "}
          <a
            href="https://mcp.composio.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline inline-flex items-center gap-0.5"
          >
            mcp.composio.dev <ExternalLink className="w-2.5 h-2.5" />
          </a>
          {" "}and{" "}
          <a
            href="https://www.mcp.run/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline inline-flex items-center gap-0.5"
          >
            mcp.run <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>

      {/* ─── Add Server Modal ─── */}
      {showAddServerForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-scale-in">
          <div className="glass-strong rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl border border-border/50">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Plus className="w-5 h-5 text-primary" />
                </div>
                <h2 className="text-lg font-semibold">Add New Server</h2>
              </div>
              <button
                onClick={() => setShowAddServerForm(false)}
                className="p-2 rounded-lg hover:bg-secondary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">
                  Server Name
                </label>
                <input
                  type="text"
                  value={serverName}
                  onChange={(e) => setServerName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-border rounded-xl text-sm bg-secondary/50
                             focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
                             transition-all duration-200"
                  placeholder="e.g., math-service, web-scraper"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-muted-foreground">
                  Connection Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { type: "stdio" as ConnectionType, icon: Terminal, label: "Standard IO" },
                    { type: "sse" as ConnectionType, icon: Globe, label: "SSE" },
                  ].map(({ type, icon: Icon, label }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setConnectionType(type)}
                      className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium
                                  transition-all duration-200 ${
                        connectionType === type
                          ? "bg-primary/10 border-primary text-primary"
                          : "bg-secondary/50 border-border text-muted-foreground hover:border-primary/50"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {connectionType === "stdio" ? (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-muted-foreground">
                      Command
                    </label>
                    <input
                      type="text"
                      value={command}
                      onChange={(e) => setCommand(e.target.value)}
                      className="w-full px-4 py-2.5 border border-border rounded-xl text-sm bg-secondary/50
                                 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
                                 transition-all duration-200"
                      placeholder="e.g., python, node, npx"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1.5 text-muted-foreground">
                      Arguments
                    </label>
                    <input
                      type="text"
                      value={args}
                      onChange={(e) => setArgs(e.target.value)}
                      className="w-full px-4 py-2.5 border border-border rounded-xl text-sm bg-secondary/50
                                 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
                                 transition-all duration-200"
                      placeholder="e.g., path/to/server.py --flag"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-sm font-medium mb-1.5 text-muted-foreground">
                    URL
                  </label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full px-4 py-2.5 border border-border rounded-xl text-sm bg-secondary/50
                               focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
                               transition-all duration-200"
                    placeholder="e.g., http://localhost:8000/events"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  onClick={() => setShowAddServerForm(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium
                             border border-border hover:bg-secondary transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={addConfig}
                  className="px-5 py-2.5 rounded-xl text-sm font-medium
                             bg-gradient-to-r from-primary to-purple-500 text-white
                             hover:shadow-lg hover:shadow-primary/25 hover:scale-[1.02]
                             transition-all duration-300"
                >
                  Add Server
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
