# AI Job Tracker - Smart Career Platform

An AI-powered job tracking ecosystem built with **Fastify**, **React**, and **LangChain/LangGraph**. This platform intelligently matches your resume to real-time job listings and provides an AI Career Strategist that can control your UI.

---

## 🏗️ Architecture Diagram

```mermaid
graph TD
    User((User))
    
    subgraph Frontend [React - Vite]
        UI[UI Components]
        Store[Local State]
        Logic[Filter Logic]
    end

    subgraph Backend [Node.js - Fastify]
        Server[Fastify Server]
        Auth[Auth Logic]
        JobService[Adzuna Integration]
        AppCtrl[Applications Controller]
    end

    subgraph AI_Core [AI Orchestration]
        LC[LangChain: Matching]
        LG[LangGraph: Assistant]
        GM[Google Gemini / LLM]
    end

    User --> UI
    UI --> Server
    Server --> JobService
    JobService <--> Adzuna((Adzuna API))
    
    Server --> LC
    LC --> GM
    
    Server --> LG
    LG --> GM
    LG -- "Action Routing" --> UI
    
    AppCtrl -- "Status Updates" --> Store
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- Adzuna API Keys (App ID & Key)
- Google Gemini API Key

### Backend Setup
1. `cd backend`
2. `npm install`
3. Create `.env`:
   ```env
   PORT=5000
   GOOGLE_API_KEY=your_gemini_key
   ADZUNA_APP_ID=your_id
   ADZUNA_APP_KEY=your_key
   ```
4. `npm start`

### Frontend Setup
1. `cd frontend`
2. `npm install`
3. Create `.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
4. `npm run dev`

---

## 🧠 AI Orchestration: LangChain & LangGraph

### LangChain: Job Matching
The matching engine uses a `ChatPromptTemplate` to perform structured analysis.
- **Scoring Approach**: The model compares the extracted resume text against the job description, analyzing skills, years of experience, and keyword density.
- **Output**: Returns a JSON object with a score (0-100) and a grouped explanation (skills/experience/keywords).

### LangGraph: AI Assistant
The "AI Strategist" uses a stateful Graph structure:
- **Nodes**: `agent` (Logic), `action` (Tool calling), `help` (Informational).
- **Tool Calling**: Uses `update_filters` to dynamically modify the React state via a CustomEvent system.
- **State Management**: Tracks conversation history and detected filters across turns.

---

## 💎 Design & UX Decisions

### Smart Application Popup
**Flow**: When a user clicks "Apply", the system opens the external tab and enters a "Pending" state.
**Reasoning**: Using a `window.onfocus` listener, the popup is triggered **only when the user returns** to the tracker.
- **Why?** Showing it immediately blocks the user's flow. Prompting upon return captures the "Action completed" moment accurately.

### AI Assistant UI: The Sidebar
- **Choice**: Collapsible Sidebar (Right-side).
- **Reasoning**: Unlike a bubble, a sidebar allows the user to see the Job Feed and the AI's actions simultaneously without overlapping critical UI elements. It provides better layout for complex "AI Strategy" dialogues.

---

## 📈 Scalability & Tradeoffs

### Scalability
- **10,000 Users**: The current in-memory storage would need to be replaced by a Redis/PostgreSQL layer. Adzuna API calls should be cached to avoid rate limiting.
- **100+ Jobs**: AI matching is performed asynchronously. For large datasets, we would implement **Vector Embeddings (FAISS/Pinecone)** to pre-filter high-scoring jobs before running a detailed LLM analysis.

### Tradeoffs
- **In-Memory Storage**: Simple for a 2-day assignment, but non-persistent across restarts.
- **PDF Extraction**: Relies on `pdf-parse` for local execution; an OCR service would be better for scanned images/protected PDFs.

---

## ✅ Deliverables Checklist
- [x] Live React Environment
- [x] Fastify Backend
- [x] LangChain Matching
- [x] LangGraph AI Assistant (Controls UI)
- [x] Smart Application Tracking
- [x] Clean, Premium UI
