# ╦  ┌─┐┌┐┌┌─┐╔═╗┬─┐┌─┐┌─┐┬ ┬
# ║  ├─┤││││ ┬║ ╦├┬┘├─┤├─┘├─┤
# ╩═╝┴ ┴┘└┘└─┘╚═╝┴└─┴ ┴┴  ┴ ┴
# Open MCP Client 

An advanced Open Source AI Assistant powered by **Next.js 15**, **LangGraph**, and the **Model Context Protocol (MCP)**. This client transforms standard LLM interactions into a powerful workstation with dynamic tools, spreadsheet analysis, and rich visual interactive components.

---

## 🌟 Key Features

### 💎 Premium Design System
*   **Aesthetics**: Sleek, glassmorphic UI with mesh gradients and custom dark-mode first styling.
*   **Components**: Built with `framer-motion` for smooth, high-end micro-animations and `lucide-react` for elegant iconography.
*   **Responsiveness**: Fully responsive layout designed for both focus-heavy desktop work and quick mobile interactions.

### 📊 Advanced Data Analysis
*   **Multi-Tab Spreadsheet**: Manage and analyze multiple data sources at once.
*   **Visual Charts**: One-click generation of **Bar, Line, Area, and Pie charts** using `recharts`.
*   **AI Data-Binding**: The AI agent can read, update, and summarize spreadsheet data in real-time.

### 🧠 Intelligent Multi-Node Agent
*   **Planner Node**: High-level reasoning node that creates strategies before executing tasks.
*   **ReAct Agent**: Dynamic tool discovery and execution through a fleet of MCP servers.
*   **Robustness**: Error handling and graceful fallback to direct LLM response if a server is disconnected.

### 🛠️ Distributed Tool Ecosystem (MCP)
*   **Math Server**: Comprehensive mathematical operations (Trigonometry, Statistics, Logarithms).
*   **Files Management**: Safe file system tools for reading, writing, and navigating the workspace.
*   **Search & Scrape**: Connect to live web services via SSE.

---

## 🚀 Quick Start

### 1. Requirements
*   **Node.js** 20+
*   **Python** 3.10+
*   **pnpm** (recommended)

### 2. Environment Setup
Create a `.env` file in the root and in the `agent/` folder with your keys:
```env
OPENAI_API_KEY=sk-...
LANGSMITH_API_KEY=lsv2_...
```

### 3. Install & Run
Use the unified development command:
```bash
npx pnpm install
pnpm dev
```
*   **Frontend**: `http://localhost:3000`
*   **Agent Backend**: `http://localhost:8123`

### 4. Docker Deployment
Deploy the full stack in one command:
```bash
docker compose up --build
```

---

## 📂 Project Structure

```text
├── agent/                # LangGraph Python backend
│   ├── sample_agent/     # Multi-node agent logic
│   ├── math_server.py    # MCP Math service
│   ├── files_server.py   # MCP File System service
│   └── .venv/            # Python virtual environment
├── app/                  # Next.js 15 Frontend
│   ├── components/       # Premium React components
│   └── api/copilotkit/   # LangGraph Bridge
├── public/               # Static assets
└── docker-compose.yml    # Full-stack Docker config
```

---

## 🤝 Contribution
Contributions are welcome! Please feel free to submit a Pull Request or open an issue.

## 📄 License
MIT License. Created with ❤️ for the AI community.
