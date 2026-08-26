# ⚡ AI Decision Flow

A **visual AI workflow builder** where each node represents an AI decision step (YES or NO). Build decision trees on a drag-and-drop canvas, execute them with **Inngest** durable functions, and watch AI-powered branching logic come to life.

![AI Decision Flow](./screenshot.png)

## 🚀 Features

- 🎨 **Visual Flow Editor** — Drag-and-drop canvas built with React Flow
- 🤖 **AI-Powered Decisions** — Each node sends a prompt to GPT and follows the YES or NO path
- ⚡ **Durable Execution** — Workflows run as Inngest step functions (retries, observability)
- 📊 **Live Execution Logs** — Real-time panel showing each AI decision with timestamps
- 💾 **Save & Load** — Named workflow saves in localStorage
- 📤 **JSON Export/Import** — Share workflows as portable JSON files
- 🎯 **Animated Edges** — Active execution path lights up with glow effects
- 🔁 **Mock Mode** — Test without an OpenAI API key (random YES/NO)

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Canvas | React Flow (`@xyflow/react`) |
| Workflow Engine | Inngest |
| AI | OpenAI (`gpt-4o-mini`) |
| UI | Tailwind CSS + Lucide Icons |
| State | React hooks + localStorage |

## 📦 Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Edit `.env.local`:

```env
# For real AI responses:
OPENAI_API_KEY=sk-your-key-here

# For mock mode (no API key needed):
OPENAI_API_KEY=mock
```

### 3. Start the development server

```bash
npm run dev
```

### 4. Start the Inngest dev server (separate terminal)

```bash
npx inngest-cli@latest dev
```

The Inngest dashboard will be available at [http://localhost:8288](http://localhost:8288).

Your app runs at [http://localhost:3000](http://localhost:3000).

## 🎮 Usage

### Building a Workflow

1. **Add nodes** using the toolbar buttons (Start, Decision, End)
2. **Connect nodes** by dragging from the green (YES) or red (NO) handles at the bottom of each Decision node
3. **Edit prompts** by double-clicking any Decision node
4. **Set edge type** using the YES/NO selector at the bottom-left of the canvas

### Running a Workflow

1. Click **Run** in the toolbar (requires at least one Start node)
2. Watch nodes animate through their states (yellow → running, green → YES, red → NO)
3. View step-by-step decisions in the **Execution Logs** panel

### Saving & Sharing

- **Save** — Persists to localStorage with a custom name
- **Load** — Browse and restore saved workflows
- **Export** — Downloads workflow as `.json`
- **Import** — Loads a previously exported `.json`

## 🏗️ Project Structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Main page
│   ├── globals.css             # Global styles + animations
│   └── api/
│       ├── inngest/route.ts    # Inngest HTTP handler
│       └── workflow/route.ts   # Trigger workflow endpoint
├── components/
│   ├── FlowCanvas.tsx          # Main React Flow canvas
│   ├── nodes/
│   │   └── DecisionNode.tsx    # Decision, Start, End nodes
│   ├── edges/
│   │   └── YesNoEdge.tsx       # Animated YES/NO edges
│   ├── Toolbar.tsx             # Top toolbar
│   ├── NodeEditor.tsx          # Prompt editing dialog
│   ├── ExecutionPanel.tsx      # Logs sidebar
│   └── WorkflowStorage.tsx     # Save/load dialogs
├── hooks/
│   └── useWorkflow.ts          # Execution state hook
├── lib/
│   ├── inngest.ts              # Inngest client
│   ├── openai.ts               # OpenAI YES/NO helper
│   └── workflow.ts             # Inngest workflow function
└── types/
    └── index.ts                # TypeScript types
```

## 🔧 How It Works

### Graph Traversal

```
START node
  ↓
[Decision Node] → GPT prompt → YES | NO
  ↓                                ↓
YES edge                       NO edge
  ↓                                ↓
Next Decision                  Next Decision
  ↓
... (until a terminal/End node or no matching edge)
```

### Inngest Step Execution

Each Decision node maps to an `await step.run(...)` call in Inngest:
- If the Inngest dev server is running, you can watch each step execute at `localhost:8288`
- Steps are retried automatically on failure
- The entire execution is logged and observable

### Mock Mode

If `OPENAI_API_KEY=mock`, the `askYesNo()` function returns a random YES/NO after a simulated delay. This lets you demo the full visual flow without needing an API key.

## 📋 Example Workflow

```
START
  ↓
"Is this a support request?"
  YES → "Is this a high-priority issue?"
          YES → Escalate (END)
          NO  → Standard Support (END)
  NO  → "Is this a sales opportunity?"
          YES → Route to Sales (END)
          NO  → General Inquiry (END)
```

## 🚢 Deployment

1. Push to GitHub
2. Deploy to Vercel: `vercel deploy`
3. Add `OPENAI_API_KEY` and Inngest keys to Vercel environment variables
4. Configure Inngest to point to your production URL

---

Built for internship assignment · Next.js + React Flow + Inngest + OpenAI
