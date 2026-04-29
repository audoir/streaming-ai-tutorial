# Streaming AI Tutorial

A collection of tutorials demonstrating HTTP streaming techniques with AI, built with [Next.js](https://nextjs.org), the [Vercel AI SDK](https://sdk.vercel.ai/), and OpenAI's GPT-4o.

## Tutorials

### 1. HTTP Streaming with SSE
Learn how to stream data from the server to the client using **Server-Sent Events (SSE)** and the **Web Streams API** — no AI required. This tutorial covers the fundamentals of streaming text word-by-word over a persistent HTTP connection.

**Route:** `/tutorials/sse` → API: `/api/sse`

---

### 2. Streaming Structured JSON with `partial-json`
Parse incomplete JSON in real-time as it streams token by token, and render a live structured UI using the [`partial-json`](https://www.npmjs.com/package/partial-json) library. This tutorial simulates how an LLM streams a complex character profile JSON object chunk by chunk.

**Route:** `/tutorials/partial-json` → API: `/api/partial-json`

---

### 3. Stream Text from GPT
Use the Vercel AI SDK's `streamText` and `useCompletion` hook to stream GPT-4o responses token-by-token in real-time with minimal boilerplate.

**Route:** `/tutorials/stream-text` → API: `/api/completion`

---

### 4. Stream Object with Zod Schema
Use `streamText` with `Output.object` and `experimental_useObject` to stream a complex, nested JSON object in real-time — validated by a **Zod schema** as each field arrives. Generates a full RPG hero character profile from a user-provided context.

**Route:** `/tutorials/stream-object` → API: `/api/stream-object`

---

## Tech Stack

- [Next.js 16](https://nextjs.org) — App Router, API Routes
- [Vercel AI SDK](https://sdk.vercel.ai/) (`ai`, `@ai-sdk/openai`, `@ai-sdk/react`)
- [OpenAI GPT-4o](https://platform.openai.com/docs/models/gpt-4o)
- [Zod](https://zod.dev/) — schema validation for streamed objects
- [partial-json](https://www.npmjs.com/package/partial-json) — incremental JSON parsing
- [Tailwind CSS v4](https://tailwindcss.com/)
- [TypeScript](https://www.typescriptlang.org/)

## Getting Started

### Prerequisites

You'll need an OpenAI API key for the AI-powered tutorials (Stream Text and Stream Object).

```bash
cp .env.example .env.local
# Add your OpenAI API key:
# OPENAI_API_KEY=sk-...
```

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the tutorial index.

### Other Commands

```bash
npm run build   # Production build
npm run start   # Start production server
npm run lint    # Run ESLint
```

## Project Structure

```
app/
├── page.tsx                        # Tutorial index / home page
├── api/
│   ├── sse/route.ts                # SSE streaming endpoint
│   ├── partial-json/route.ts       # Partial JSON streaming endpoint
│   ├── completion/route.ts         # streamText (GPT) endpoint
│   └── stream-object/
│       ├── route.ts                # streamObject (GPT + Zod) endpoint
│       └── schema.ts               # Zod schema for hero profile
└── tutorials/
    ├── sse/page.tsx
    ├── partial-json/page.tsx
    ├── stream-text/page.tsx
    └── stream-object/page.tsx
```
