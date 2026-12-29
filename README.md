# RAG Studio (AskYourDocs)

**Chat with your documents. Get answers you can check.**

RAG Studio is a full-stack Retrieval-Augmented Generation (RAG) web app. You upload your documents, ask questions in plain English, and the app answers using only the content it finds in those documents. Every answer shows the exact sources it used, so you can verify the result.

The app is built with **Node.js, Express, TypeScript, LangChain, Groq, Pinecone, Hugging Face embeddings, React, Vite, and Tailwind CSS**.

---

## Features

- **Upload many file types** — PDF, TXT, Markdown (MD), HTML, and DOCX. Drop files anywhere on the page or use the upload button.
- **Grounded answers** — the model only answers from your documents. If nothing relevant is found, it says so instead of making something up.
- **Clear source citations** — every answer shows the file name, chunk number, match score, and the full text that was used. Sources expand with one click.
- **Live streaming** — answers appear word by word. You can stop the answer mid-way, regenerate it, or copy it.
- **Markdown output** — headings, lists, tables, and code blocks are rendered neatly.
- **Chat memory** — follow-up questions keep the context of the conversation.
- **Suggested questions** — a pool of starter questions with a shuffle button.
- **Command palette** — press `Ctrl/⌘ + K` to search actions and questions, then run them with the keyboard.
- **Global drag and drop** — drop files on the window to open the uploader with files already selected.
- **Light and dark mode** — a warm cream theme and a warm charcoal theme. The choice is saved, and it follows your system setting on first visit.
- **Works on mobile** — the sidebar becomes a slide-in drawer.
- **Demo mode** — the app still runs without API keys, so you can try the flow right away.
- **A small easter egg** — a tiny pixel Goku runs in the message box while you type and powers up into Ultra Instinct when you send a message.

---

## How It Works

```text
1. You upload files
        |
        v
2. Text is extracted from each file (PDF, TXT, MD, HTML, DOCX)
        |
        v
3. Text is split into chunks (1000 characters, 200 overlap)
        |
        v
4. Each chunk is turned into a 384-number vector (BAAI/bge-small-en)
        |
        v
5. Vectors are saved in Pinecone (or in memory if Pinecone is not set up)
        |
        v
6. You ask a question
        |
        v
7. The question is turned into a vector and matched with the closest chunks
        |
        v
8. The best chunks (top 4) become the context for the Groq LLM
        |
        v
9. The answer streams back to the screen, together with its sources
```

If no chunk passes the similarity threshold, the app returns a short refusal message and does not call the LLM. This keeps answers honest.

---

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Markdown, Lucide icons |
| Backend | Node.js, Express, TypeScript, Multer, pdf-parse, Cheerio |
| AI and RAG | LangChain (LCEL), Groq (`llama-3.3-70b-versatile`), Hugging Face Inference API, Pinecone |
| Embeddings | `BAAI/bge-small-en` (384 dimensions) with a local fallback encoder |
| Document loaders | PDF, plain text, Markdown, HTML, DOCX (built-in ZIP and XML reader) |
| Streaming | Newline-delimited JSON (NDJSON) over `fetch` with `AbortController` for stop |
| Deploy | Netlify (frontend), Render (backend), Docker (single container) |

---

## Getting Started

### Requirements

- Node.js 18 or newer (Node 20 recommended)
- npm
- Optional: API keys for Groq, Pinecone, and Hugging Face (the app runs in demo mode without them)

### 1. Clone the repository

```bash
git clone https://github.com/ChandanSha-bit/AskYourDocs.git
cd AskYourDocs
```

### 2. Install dependencies

```bash
npm install
npm install --prefix backend --legacy-peer-deps
npm install --prefix frontend --legacy-peer-deps
```

`--legacy-peer-deps` keeps npm from complaining about a version mismatch between two LangChain packages.

### 3. Set up environment variables

**Windows (PowerShell):**

```powershell
Copy-Item backend\.env.example backend\.env
```

**macOS / Linux:**

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and add your real keys. If you skip this step, the backend reads `.env.example` and starts in demo mode.

For local development the frontend needs no `.env` file. Vite forwards `/api` calls to `http://localhost:5000`.

### 4. Run the app

From the project root:

```bash
npm run dev
```

This starts both parts at once:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

You can also run them in two separate terminals:

```bash
npm run dev:backend   # terminal 1
npm run dev:frontend  # terminal 2
```

Open **http://localhost:5173**, upload a document, and ask a question.

---

## Environment Variables

All backend variables live in `backend/.env`. The file is git-ignored, so your keys stay private.

| Variable | Default | Required | What it does |
| --- | --- | --- | --- |
| `PORT` | `5000` | No | Port the backend listens on |
| `NODE_ENV` | `development` | No | Set to `production` on a server |
| `CLIENT_URL` | `http://localhost:5173` | No | Frontend address allowed by CORS (`FRONTEND_URL` also works) |
| `GROQ_API_KEY` | placeholder | For real answers | API key from https://console.groq.com |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | No | Groq model name |
| `PINECONE_API_KEY` | placeholder | For saved vectors | API key from https://app.pinecone.io |
| `PINECONE_INDEX` | `rag-index` | No | Pinecone index name (384 dimensions, cosine metric) |
| `PINECONE_NAMESPACE` | `default-namespace` | No | Namespace inside the index |
| `EMBEDDING_MODEL` | `BAAI/bge-small-en` | No | Hugging Face embedding model |
| `HUGGINGFACE_API_KEY` | placeholder | No | Hugging Face token; optional, improves rate limits |
| `CHUNK_SIZE` | `1000` | No | Characters per chunk |
| `CHUNK_OVERLAP` | `200` | No | Overlap between neighbouring chunks |
| `TOP_K_RESULTS` | `4` | No | How many chunks are sent to the LLM |
| `SIMILARITY_SCORE_THRESHOLD` | `0.3` | No | Minimum match score for a chunk to count as relevant |

Frontend variables live in `frontend/.env`:

| Variable | Default | What it does |
| --- | --- | --- |
| `VITE_API_URL` | `/api` | Full backend API address, for example `https://your-backend.onrender.com/api` |

### Getting the keys

- **Groq** — create a free key at https://console.groq.com.
- **Pinecone** — create a key at https://app.pinecone.io, then create an index named `rag-index` with **384 dimensions** and the **cosine** metric.
- **Hugging Face** — optional token from https://huggingface.co/settings/tokens.

Placeholder values (anything starting with `gsk_your`, `your_pinecone`, `hf_your`, or `pcsk_demo`) are treated as missing, so the app never sends a fake key to a provider.

---

## Demo Mode

The app is designed to keep working when keys are missing. This is useful for testing the flow, but it is not meant for real use.

| Missing item | What happens |
| --- | --- |
| Groq key | The answer streams a short copy of the retrieved text with a note to add a real key. No LLM is called. |
| Pinecone key | Vectors are kept in memory. Uploads work, but they are lost when the backend restarts. |
| Hugging Face access | A simple local word-hash encoder is used instead. Its scores are lower, so the threshold is relaxed to `min(threshold, 0.2)` while it is active. |

`GET /api/health` tells you what is active. It returns `healthy` when both Groq and Pinecone are set up, and `degraded` otherwise. This is expected in demo mode.

---

## API Reference

All endpoints are under `/api`. The rate limit is **100 requests per 15 minutes per IP**.

| Method | Endpoint | Body | What it does |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Service status, uptime, active models |
| `GET` | `/health` | — | Simple ping used by hosting health checks |
| `POST` | `/api/upload` | `multipart/form-data`, field `documents` | Extract, split, embed, and index files. Up to 10 files, 25 MB each |
| `POST` | `/api/chat` | `{ "message": "...", "history": [] }` | Non-streaming answer with sources |
| `POST` | `/api/chat/stream` | `{ "message": "...", "history": [] }` | Streaming answer as newline-delimited JSON |
| `DELETE` | `/api/documents` | — | Clear all vectors in the namespace |

### Upload response (example)

```json
{
  "success": true,
  "message": "Successfully indexed 1 document\nTotal chunks: 27\nVectors uploaded: 27",
  "documents": [
    {
      "documentId": "9f1c...",
      "filename": "handbook.pdf",
      "fileType": "pdf",
      "chunksCount": 27,
      "status": "indexed"
    }
  ],
  "totalChunksIndexed": 27
}
```

### Stream format

`POST /api/chat/stream` sends one JSON object per line:

```json
{"type":"metadata","sources":[{"filename":"handbook.pdf","chunkNumber":4,"similarityScore":0.82,"text":"...","documentId":"9f1c..."}]}
{"type":"chunk","text":"The "}
{"type":"chunk","text":"handbook says..."}
```

The `metadata` line always comes first. If nothing relevant is found, `sources` is empty and the only chunk is:

```text
I couldn't find this information in the uploaded documents.
```

The frontend closes the request with `AbortController` when you press **Stop**.

---

## Project Structure

```text
AskYourDocs/
├── backend/
│   ├── src/
│   │   ├── config/        Loads .env and exposes typed config values
│   │   ├── controllers/   Request handlers for upload, chat, health, documents
│   │   ├── routes/        Express route definitions
│   │   ├── services/      Embedding, retrieval, upload, and chat logic
│   │   ├── langchain/     Prompt, memory, and LCEL chain
│   │   ├── loaders/       Text extraction for PDF, TXT, MD, HTML, DOCX
│   │   ├── vectorstore/   Vector store interface, Pinecone and memory store
│   │   ├── middleware/    Upload, rate limit, logging, error handling
│   │   ├── utils/         Text splitter, logger, metrics, key checks
│   │   ├── app.ts         Express app and dependency wiring
│   │   └── server.ts      Server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    Header, Sidebar, ChatMessage, SourceViewer,
│   │   │                  DocumentUploadModal, CommandPalette, GokuBot, ...
│   │   ├── context/       ChatContext (chat, documents, theme, toasts)
│   │   ├── hooks/         useChat, useUpload
│   │   ├── pages/         ChatPage
│   │   ├── services/      API client and stream reader
│   │   ├── index.css      Theme tokens, markdown styles, animations
│   │   └── main.tsx
│   ├── tailwind.config.js
│   ├── .env.example
│   └── package.json
├── Dockerfile             Single container for backend + frontend
├── render.yaml            Render backend blueprint
├── netlify.toml           Netlify frontend settings
└── package.json           Root scripts (dev, build, start)
```

---

## Frontend Notes

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl / ⌘ + K` | Open or close the command palette |
| `/` | Focus the message box (when not already typing) |
| `Enter` | Send the message |
| `Shift + Enter` | New line |
| `↑` `↓` then `Enter` | Move through palette items and run one |
| `Esc` | Close the palette or the upload window |

### Themes

All color tokens are CSS variables defined in `frontend/src/index.css`. Light values live in `:root`, dark values live in `.dark`. Toggling the `dark` class on the `<html>` element re-themes the whole app. The theme button in the header and the command palette both switch it, and the choice is saved as `rag_theme` in `localStorage`.

### Document list

The sidebar reads the upload response from the backend. A copy is kept in `localStorage` so the list is still visible after a page refresh. The backend is always the source of truth.

---

## Scripts

| Where | Command | What it does |
| --- | --- | --- |
| Root | `npm run dev` | Run backend and frontend together |
| Root | `npm run dev:backend` | Run only the backend |
| Root | `npm run dev:frontend` | Run only the frontend |
| Root | `npm run build` | Build backend and frontend |
| Root | `npm start` | Start the built backend |
| Backend | `npm run dev` | Start with auto-reload (`tsx watch`) |
| Backend | `npm run build` | Compile TypeScript to `dist/` |
| Backend | `npm start` | Run the compiled server |
| Backend | `npm run lint` | Type-check only |
| Frontend | `npm run dev` | Start Vite dev server |
| Frontend | `npm run build` | Build for production |
| Frontend | `npm run lint` | Type-check only |
| Frontend | `npm run preview` | Preview the production build |

---

## Deployment

### Option A: Netlify (frontend) + Render (backend)

**Backend on Render**

1. Push the project to GitHub.
2. In Render, choose **New → Blueprint** and pick the repo. `render.yaml` sets the root folder to `backend`, the build command, the start command, and the `/health` check.
3. Add these secrets in the Render dashboard: `GROQ_API_KEY`, `PINECONE_API_KEY`, optionally `HUGGINGFACE_API_KEY`.
4. Set `FRONTEND_URL` to your Netlify address once it is known.
5. After deploy, note the backend URL, for example `https://rag-backend.onrender.com`.

**Frontend on Netlify**

1. In Netlify, choose **Add new site → Import an existing project** and pick the repo.
2. `netlify.toml` already sets base `frontend`, publish `dist`, build command `npm run build`, and a single-page redirect to `index.html`.
3. Add an environment variable: `VITE_API_URL = https://<your-backend>.onrender.com/api`.
4. Deploy. If you change `VITE_API_URL` later, trigger a new deploy.

**Pinecone checklist:** index name `rag-index`, dimension `384`, metric `cosine`. When no valid Pinecone key is set, the backend falls back to an in-memory store.

### Option B: Docker (one container, one port)

The Dockerfile builds both parts and serves the UI and API together on port `7860`.

```bash
docker build -t rag-studio .
docker run --rm -p 7860:7860 --env-file backend/.env rag-studio
```

Open **http://localhost:7860**. To use another port, change the publish mapping (`-p 8080:7860`) or set `PORT` inside the container.

When `frontend/dist` exists, the backend also serves the built frontend on its own port during normal `npm start` runs.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| "I couldn't find this information in the uploaded documents." | The question did not match any chunk well enough, or the document is no longer indexed. Without Pinecone, uploads are cleared on every backend restart. Upload again and check that `/api/health` says `pinecone: healthy`. |
| Answers start with `[Mock Response ...]` | The Groq key is missing or still a placeholder. Add a real `GROQ_API_KEY` to `backend/.env` and restart the backend. |
| `/api/health` returns `degraded` | At least one key is missing, empty, or still a placeholder. Expected in demo mode. |
| `The 'bg-cream-100' class does not exist` after editing `tailwind.config.js` | The dev server cached the old theme. Stop Vite and run `npm run dev` again. |
| Network or CORS errors in the browser | Make sure the backend runs on port 5000. In production, check `VITE_API_URL`, `CLIENT_URL` / `FRONTEND_URL`, and redeploy the frontend. |
| npm peer dependency error | Install with `--legacy-peer-deps`, as shown in the setup steps. |
| A large file is rejected | The limit is 25 MB per file and 10 files per upload. |
| Too many requests (429) | The API allows 100 requests per 15 minutes per IP. Wait a few minutes. |

---

## Good to Know

- **No real keys, no real answers.** Demo mode streams retrieved text so you can test the interface, but it does not call an LLM.
- **Memory store is temporary.** Without Pinecone, vectors live in the backend process and disappear on restart.
- **No accounts or login.** All visitors share one knowledge base on a running instance.
- **Free hosting sleeps.** Some free hosting plans stop idle services. When the service wakes up, in-memory vectors are gone. Use Pinecone to keep them.

---

## License

ISC
