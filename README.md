# Invoice Intelligence — DDL Labs Assignment

Upload invoices (PDF or scanned images), extract structured fields with OCR + LLM, run an approval workflow, and ask grounded questions over the indexed content with citations via RAG.

**Candidate:** Ayush Yadav  
**Repository:** https://github.com/Ayush215mb/ddl-labs-assignment

![Homepage](./public/homepage.png)

---

## Purpose

This app turns invoice files into structured records and a searchable knowledge base:

1. **Ingest** — accept PDF or image uploads
2. **OCR / text extract** — pull raw text from the file
3. **Field extraction** — LLM extracts vendor, invoice number, date, total, and currency
4. **Workflow** — flag invoices above a ₹50,000 approval threshold
5. **Index** — chunk text, embed, and store in Postgres + pgvector
6. **Q&A** — chat over invoices with retrieval-backed answers (and clear refusal when context is missing)

Sample invoices live in [`test-data/`](./test-data/) (PDFs and scanned/image invoices).

---

## Prerequisites

- **Node.js** 20+
- **pnpm** 9+ (`corepack enable` then `corepack prepare pnpm@latest --activate`, or install via npm)
- **Docker** + Docker Compose (for Postgres / pgvector)
- A **Google AI (Gemini) API key** — [Google AI Studio](https://aistudio.google.com/apikey)

---

## Setup and run

### 1. Clone and install

```bash
git clone https://github.com/Ayush215mb/ddl-labs-assignment.git
cd ddl-labs-assignment
pnpm install
```

### 2. Environment

Copy the example env file and fill in values (never commit secrets):

```bash
cp .env.example .env
```

| Variable         | Description                                     | Example (local)                                          |
| ---------------- | ----------------------------------------------- | -------------------------------------------------------- |
| `GEMINI_API_KEY` | Google AI API key for LLM + embeddings          | your key from AI Studio                                  |
| `DATABASE_URL`   | Postgres connection string (must match Compose) | `postgresql://postgres:postgres@localhost:5432/ddl-labs` |

`.env.example` ships with empty placeholders only — no secrets.

### 3. Start the database

Postgres 17 with the `pgvector` extension is defined in `docker-compose.yaml`. Schema is applied with Drizzle:

```bash
pnpm db:up
```

This starts the container, waits until it is healthy, then runs `drizzle-kit push`.

Useful DB commands:

| Command         | What it does                          |
| --------------- | ------------------------------------- |
| `pnpm db:up`    | Start Postgres and push schema        |
| `pnpm db:down`  | Stop containers                       |
| `pnpm db:reset` | Wipe volume, recreate DB, push schema |

### 4. Run the app

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Technologies

| Layer              | Choice                                                                   |
| ------------------ | ------------------------------------------------------------------------ |
| Frontend / backend | **Next.js 16** (App Router), **React 19**, TypeScript, Tailwind / shadcn |
| OCR                | **Tesseract.js** (images); **pdf-parse** (born-digital PDFs)             |
| LLM                | **Gemini 3.5 Flash Lite** (`gemini-3.5-flash-lite`) via `@ai-sdk/google` |
| Embeddings         | **`gemini-embedding-001`** (1536 dimensions)                             |
| Database           | **PostgreSQL 17** (Docker)                                               |
| Vector store       | **pgvector** (HNSW cosine index on `documents.embedding`)                |
| ORM / schema       | **Drizzle ORM** + Drizzle Kit                                            |
| Chunking           | LangChain `RecursiveCharacterTextSplitter`                               |
| Validation         | Zod                                                                      |

---

## Submission summary

| Item                        | Details                                                                                |
| --------------------------- | -------------------------------------------------------------------------------------- |
| Candidate Name              | Ayush Yadav                                                                            |
| GitHub Repository           | https://github.com/Ayush215mb/ddl-labs-assignment                                      |
| OCR Tool Used               | Tesseract.js (images) + pdf-parse (PDFs)                                               |
| LLM & Embedding Model       | Gemini 3.5 Flash Lite / `gemini-embedding-001` (Google)                                |
| Database & Vector Store     | PostgreSQL 17 + pgvector                                                               |
| Workflow & Frontend/Backend | Next.js App Router + server actions; approval threshold workflow                       |
| Demo Video                  | _[https://drive.google.com/file/d/1ixuRZ7Y_krVHII2RpOhIgy8nVX_nNers/view?usp=sharing]_ |
| Executive Summary Report    | [`Executive-Summary-Report.pdf`](./Executive-Summary-Report.pdf)                       |
| Known Limitations           | See [Known limitations](#known-limitations) below                                      |

---

## Workflow overview

```
Upload (PDF / image)
        │
        ▼
┌───────────────────┐
│ 1. OCR / extract  │  pdf-parse or Tesseract.js (+ Sharp preprocess)
└─────────┬─────────┘
          ▼
┌───────────────────┐
│ 2. LLM extraction │  Gemini → vendor, number, date, total, currency
└─────────┬─────────┘
          ▼
┌───────────────────┐
│ 3. Workflow       │  total > 50,000 → needs_approval = true
└─────────┬─────────┘
          ▼
┌───────────────────┐
│ 4. Index (RAG)    │  chunk → embed → store in documents (pgvector)
└─────────┬─────────┘
          ▼
┌───────────────────┐
│ 5. Chat Q&A       │  searchKnowledgeBase tool → cite retrieved chunks
└───────────────────┘
```

Status lifecycle on each invoice row: `processing` → `completed` or `failed` (with step + error message). High-value invoices show a **Needs Approval** badge when completed above the threshold (`APPROVAL_THRESHOLD` in `lib/invoice-config.ts`, currently `50_000`).

Pipeline entry point: `app/upload/action.ts` (`processFile`). Chat API: `app/api/chat/route.ts`.

---

## Sample invoices

Use files under `test-data/` for local demos:

| File                                                                          | Type            |
| ----------------------------------------------------------------------------- | --------------- |
| `invoice_03_dec_2026.pdf`                                                     | PDF             |
| `Indian Brand Invoice - Product Invoice.jpeg`                                 | Scanned / image |
| `Invoice Template Red – Create Professionally Designed Bills Easily.jpeg`     | Image           |
| `Beige Minimalist Typecentric Professional Invoice - Templates by Canva.jpeg` | Image           |
| `_ (1).jpeg`                                                                  | Image           |

At least five samples are included, including multiple scanned/image invoices.

---

## Testing

Automated unit/e2e suites are not wired in this repo yet. Validate end-to-end manually (aligned with the demo script):

1. **Upload** — send a PDF and at least one scanned JPEG from `test-data/`
2. **OCR & fields** — confirm vendor, invoice number, date, total, and currency appear in the invoices table
3. **Workflow status** — check `processing` → `completed`; for totals above 50,000, confirm **Needs Approval**
4. **Question with citation** — in chat, ask something answerable from an uploaded invoice (e.g. vendor or total); answer should come from the knowledge-base tool
5. **Automation result** — confirm embedding/index step completed (chunks visible on `/documents`)
6. **Unsupported question** — ask something outside the invoices; the assistant should say information was not found rather than inventing an answer
7. **Error handling** — upload an unsupported file type or a blank image and confirm a clear failure status / message

---

## Known limitations

- **PDF text quality** — born-digital PDFs use `pdf-parse` only (no page rasterization + OCR fallback). Scanned PDFs without a text layer may yield empty or poor extraction.
- **OCR accuracy** — Tesseract on photos/scans can misread amounts, dates, and vendor names; extraction quality depends on image clarity (Sharp upscale/grayscale helps but is not perfect).
- **English-focused OCR** — Tesseract worker is loaded with `eng` only.
- **Single-pass extraction** — no human-in-the-loop field correction UI; failed Zod validation marks the invoice as failed.
- **API cost & rate limits** — every upload and chat turn calls Gemini (extract + embed and/or chat); local demos need a valid key and quota.

---

## Project structure (high level)

```
app/                 # Next.js routes (home, upload UI, chat, documents, API)
components/          # UI + chat elements
lib/                 # OCR, extraction, embeddings, chunking, DB, search
test-data/           # Sample invoices (PDF + images)
docker-compose.yaml  # pgvector Postgres
.env.example         # Required env vars (no secrets)
```

---

## Demo video & executive summary

- **Demo video (2–3 min):** cover upload → OCR/fields → workflow status → cited Q&A → automation/index result → unsupported question / errors. _[link TBD]_
- **Executive summary (≈500 words, PDF):** [`Executive-Summary-Report.pdf`](./Executive-Summary-Report.pdf) — approach, architecture (including why a single Next.js app), OCR/extraction/workflow/RAG, challenges, limitations, and future improvements.
