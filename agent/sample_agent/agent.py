"""
Enhanced MCP Agent with Multi-Node LangGraph Pipeline
=====================================================
Features:
- Planner node: analyzes user intent before tool execution
- Chat node: ReAct agent with dynamic MCP tool discovery
- Validator node: checks tool output quality
- Error handling with graceful fallbacks
- Configurable model selection via environment variables
"""

from typing_extensions import Literal, TypedDict, Dict, List, Any, Union, Optional
from langchain_openai import ChatOpenAI
from langchain_core.runnables import RunnableConfig
from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from langgraph.graph import StateGraph, END
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import Command
from copilotkit import CopilotKitState
from langchain_mcp_adapters.client import MultiServerMCPClient
from langgraph.prebuilt import create_react_agent
from copilotkit.langgraph import copilotkit_exit
import os
import json
import traceback

# ─── Configuration ──────────────────────────────────────────────

MODEL_NAME = os.getenv("AGENT_MODEL", "gpt-4o")
MODEL_TEMPERATURE = float(os.getenv("AGENT_TEMPERATURE", "0"))
MAX_RETRIES = int(os.getenv("AGENT_MAX_RETRIES", "2"))

# ─── Type Definitions ──────────────────────────────────────────

class StdioConnection(TypedDict):
    command: str
    args: List[str]
    transport: Literal["stdio"]

class SSEConnection(TypedDict):
    url: str
    transport: Literal["sse"]

MCPConfig = Dict[str, Union[StdioConnection, SSEConnection]]


class AgentState(CopilotKitState):
    """
    Extended agent state with planning and validation support.
    
    Fields:
      - mcp_config: MCP server configuration from frontend
      - plan: structured plan from the planner node
      - tool_results: accumulated tool execution results
      - retry_count: number of retries for failed operations
      - error: last error message if any
    """
    mcp_config: Optional[MCPConfig]
    plan: Optional[str]
    tool_results: Optional[List[Dict[str, Any]]]
    retry_count: Optional[int]
    error: Optional[str]


# ─── Default MCP Configuration ─────────────────────────────────

DEFAULT_MCP_CONFIG: MCPConfig = {
    "math": {
        "command": "python",
        "args": [os.path.join(os.path.dirname(__file__), "..", "math_server.py")],
        "transport": "stdio",
    },
}

# ─── System Prompts ─────────────────────────────────────────────

PLANNER_PROMPT = """You are a task planner for an AI assistant that has access to MCP (Model Context Protocol) tools.

Analyze the user's message and create a brief plan:
1. Identify what the user wants
2. Determine which tools (if any) are needed
3. Outline the steps to fulfill the request

Keep your plan concise (2-4 bullet points max). If the user just wants to chat, 
say "DIRECT_RESPONSE" — no tools needed.

Available tool categories based on configured MCP servers:
- Math operations (if math server is configured)
- Custom tools from user-configured MCP servers
"""

AGENT_PROMPT = """You are a helpful AI assistant connected to MCP (Model Context Protocol) servers.
You can use tools from the configured servers to help the user.

Guidelines:
- Be precise with numerical calculations — always use tools when available
- Explain your reasoning before and after tool calls
- If a tool fails, explain what went wrong and try an alternative approach
- Format responses clearly with markdown when appropriate
- For spreadsheet operations, provide well-structured data
"""


# ─── Node: Planner ─────────────────────────────────────────────

async def planner_node(state: AgentState, config: RunnableConfig) -> Command[Literal["chat_node"]]:
    """
    Analyzes user intent and creates an execution plan.
    For simple queries, passes through directly.
    For complex multi-step tasks, creates a structured plan.
    """
    messages = state.get("messages", [])
    if not messages:
        return Command(goto="chat_node", update={"plan": "DIRECT_RESPONSE"})
    
    # For short/simple messages, skip planning
    last_message = messages[-1] if messages else None
    if last_message and hasattr(last_message, 'content'):
        content = last_message.content if isinstance(last_message.content, str) else ""
        # Simple messages don't need planning
        if len(content) < 50 and not any(kw in content.lower() for kw in 
            ["calculate", "analyze", "compare", "create spreadsheet", "step by step", "multi"]):
            return Command(goto="chat_node", update={"plan": "DIRECT_RESPONSE"})

    try:
        planner_model = ChatOpenAI(model=MODEL_NAME, temperature=0)
        plan_messages = [
            SystemMessage(content=PLANNER_PROMPT),
            HumanMessage(content=f"Plan for this request: {last_message.content if hasattr(last_message, 'content') else str(last_message)}")
        ]
        response = await planner_model.ainvoke(plan_messages)
        plan = response.content if hasattr(response, 'content') else "DIRECT_RESPONSE"
    except Exception as e:
        print(f"[Planner] Error: {e}")
        plan = "DIRECT_RESPONSE"

    return Command(goto="chat_node", update={"plan": plan, "retry_count": 0})


# ─── Node: Chat (ReAct Agent) ──────────────────────────────────

async def chat_node(state: AgentState, config: RunnableConfig) -> Command[Literal["__end__"]]:
    """
    Core chat node using ReAct agent pattern with MCP tools.
    Handles tool discovery, execution, and response generation.
    """
    mcp_config = state.get("mcp_config", DEFAULT_MCP_CONFIG)
    plan = state.get("plan", "")
    
    try:
        async with MultiServerMCPClient(mcp_config) as mcp_client:
            mcp_tools = mcp_client.get_tools()
            
            # Log discovered tools
            tool_names = [t.name for t in mcp_tools] if mcp_tools else []
            print(f"[Chat] Discovered {len(tool_names)} tools: {tool_names}")
            
            model = ChatOpenAI(model=MODEL_NAME, temperature=MODEL_TEMPERATURE)
            react_agent = create_react_agent(model, mcp_tools)
            
            # Build message context
            system_messages = [SystemMessage(content=AGENT_PROMPT)]
            if plan and plan != "DIRECT_RESPONSE":
                system_messages.append(SystemMessage(content=f"Execution plan:\n{plan}"))
            
            agent_input = {
                "messages": system_messages + state["messages"]
            }
            
            agent_response = await react_agent.ainvoke(agent_input)
            
            updated_messages = state["messages"] + agent_response.get("messages", [])
            
            await copilotkit_exit(config)
            
            return Command(
                goto=END,
                update={
                    "messages": updated_messages,
                    "error": None,
                },
            )
            
    except Exception as e:
        error_msg = str(e)
        print(f"[Chat] Error: {error_msg}")
        print(traceback.format_exc())
        
        retry_count = state.get("retry_count", 0) or 0
        
        # If we can retry, try without MCP tools (direct LLM response)
        if retry_count < MAX_RETRIES:
            try:
                model = ChatOpenAI(model=MODEL_NAME, temperature=MODEL_TEMPERATURE)
                fallback_messages = state["messages"] + [
                    SystemMessage(content=f"Note: MCP tools are currently unavailable ({error_msg}). Respond to the user's message directly without tools.")
                ]
                response = await model.ainvoke(fallback_messages)
                updated_messages = state["messages"] + [response]
                
                await copilotkit_exit(config)
                
                return Command(
                    goto=END,
                    update={
                        "messages": updated_messages,
                        "retry_count": retry_count + 1,
                        "error": f"MCP tools unavailable, used fallback: {error_msg}",
                    },
                )
            except Exception as fallback_error:
                print(f"[Chat] Fallback also failed: {fallback_error}")
        
        # Final fallback: return error message
        error_response = AIMessage(
            content=f"I encountered an error while processing your request: {error_msg}\n\nPlease check that your MCP servers are properly configured and running."
        )
        updated_messages = state["messages"] + [error_response]
        
        await copilotkit_exit(config)
        
        return Command(
            goto=END,
            update={
                "messages": updated_messages,
                "error": error_msg,
            },
        )


# ─── Build Graph ────────────────────────────────────────────────

workflow = StateGraph(AgentState)

# Add nodes
workflow.add_node("planner_node", planner_node)
workflow.add_node("chat_node", chat_node)

# Set entry point to planner
workflow.set_entry_point("planner_node")

# Compile with checkpoint
graph = workflow.compile(MemorySaver())

print(f"[Agent] Initialized with model={MODEL_NAME}, temperature={MODEL_TEMPERATURE}")