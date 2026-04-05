import {
  CopilotRuntime,
  copilotRuntimeNextJSAppRouterEndpoint,
  langGraphPlatformEndpoint,
  LangChainAdapter,
} from "@copilotkit/runtime";
import { NextRequest, NextResponse } from "next/server";
import { ChatOpenAI } from "@langchain/openai";

// ─── Model Configuration ───────────────────────────────────────
// Supports switching models via COPILOT_MODEL env variable
const SUPPORTED_MODELS = ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"];
const modelName = process.env.COPILOT_MODEL || "gpt-4o-mini";

const model = new ChatOpenAI({
  modelName,
  temperature: parseFloat(process.env.COPILOT_TEMPERATURE || "0"),
  apiKey: process.env.OPENAI_API_KEY,
  maxTokens: parseInt(process.env.COPILOT_MAX_TOKENS || "4096"),
});

// ─── Service Adapter ───────────────────────────────────────────
const serviceAdapter = new LangChainAdapter({
  chainFn: async ({ messages, tools }) => {
    return model.bindTools(tools, { strict: true }).stream(messages);
  },
});

// ─── Agent Deployment URL ──────────────────────────────────────
const agentDeploymentUrl = process.env.AGENT_DEPLOYMENT_URL || "http://localhost:8123";

// ─── CopilotKit Runtime ────────────────────────────────────────
const runtime = new CopilotRuntime({
  remoteEndpoints: [
    langGraphPlatformEndpoint({
      deploymentUrl: agentDeploymentUrl,
      langsmithApiKey: process.env.LANGSMITH_API_KEY,
      agents: [
        {
          name: "sample_agent",
          description:
            "A helpful AI agent that can connect to MCP servers and use their tools. It can perform calculations, data analysis, and more based on the configured MCP servers.",
        },
      ],
    }),
  ],
});

// ─── POST Handler ──────────────────────────────────────────────
export const POST = async (req: NextRequest) => {
  try {
    const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
      runtime,
      serviceAdapter,
      endpoint: "/api/copilotkit",
    });

    return handleRequest(req);
  } catch (error) {
    console.error("[CopilotKit API Error]:", error);
    return NextResponse.json(
      {
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
};

// ─── Health Check ──────────────────────────────────────────────
export const GET = async () => {
  return NextResponse.json({
    status: "healthy",
    model: modelName,
    supportedModels: SUPPORTED_MODELS,
    agentUrl: agentDeploymentUrl,
    timestamp: new Date().toISOString(),
  });
};